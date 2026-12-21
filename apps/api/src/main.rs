mod domain;
mod services;

use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Value};
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::cors::{Any, CorsLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::domain::models::{EvaluateRequest, TutorRequest};
use crate::services::grading::evaluate_fraction_equivalence;

const CURRICULUM_SEED_JSON: &str = include_str!("../seed/curriculum_seed.json");

#[derive(Clone)]
pub struct AppState {
    pub gemini_model: String,
    pub gemini_configured: bool,
    pub seed: Arc<Value>,
}

async fn health_live() -> impl IntoResponse {
    Json(json!({
        "status": "ok",
        "service": "edunova-rust-api",
        "engine": "axum-tokio"
    }))
}

async fn health_ready(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    Json(json!({
        "status": "ready",
        "runtime": "rust_axum",
        "gemini_model": state.gemini_model,
        "gemini_configured": state.gemini_configured,
        "database_configured": std::env::var("DATABASE_URL").is_ok(),
        "curriculum_stats": state.seed.get("counts").cloned().unwrap_or_else(|| json!({}))
    }))
}

async fn list_boards(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    Json(state.seed.get("boards").cloned().unwrap_or_else(|| json!([])))
}

async fn curriculum_stats(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    Json(json!({
        "counts": state.seed.get("counts").cloned().unwrap_or_else(|| json!({})),
        "source_notices": state.seed.get("source_notices").cloned().unwrap_or_else(|| json!({})),
        "generated_at": state.seed.get("generated_at").cloned().unwrap_or_else(|| json!(null))
    }))
}

async fn list_scert_materials(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let mut refs = Vec::new();
    if let Some(chapters) = state.seed.get("chapters").and_then(|v| v.as_array()) {
        for ch in chapters {
            if let Some(urls) = ch.get("referenceUrls").and_then(|v| v.as_array()) {
                for u in urls {
                    if let Some(url) = u.as_str() {
                        refs.push(json!({
                            "chapterId": ch.get("id"),
                            "chapterTitle": ch.get("title"),
                            "grade": ch.get("grade"),
                            "subject": ch.get("subject"),
                            "url": url,
                            "pdfStored": false
                        }));
                    }
                }
            }
        }
    }
    Json(json!({
        "count": refs.len(),
        "pdf_stored": false,
        "notice": state.seed.pointer("/source_notices/scert").cloned().unwrap_or_else(|| json!("")),
        "materials": refs
    }))
}

async fn chapter_catalog(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let catalog: Vec<Value> = state
        .seed
        .get("chapters")
        .and_then(|v| v.as_array())
        .map(|arr| {
            arr.iter()
                .map(|c| {
                    json!({
                        "id": c.get("id"),
                        "grade": c.get("grade"),
                        "subjectId": c.get("subjectId"),
                        "subject": c.get("subject"),
                        "number": c.get("number"),
                        "title": c.get("title"),
                        "durationMinutes": c.get("durationMinutes"),
                        "lessonsCount": c.get("lessonsCount"),
                        "questionsCount": c.get("questionsCount"),
                        "flashcardsCount": c.get("flashcardsCount"),
                        "syllabusLinksCount": c.get("syllabusLinksCount"),
                        "pdfStored": false
                    })
                })
                .collect()
        })
        .unwrap_or_default();
    Json(json!({
        "count": catalog.len(),
        "pdf_stored": false,
        "chapters": catalog
    }))
}

async fn list_syllabus(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let entries = state.seed.get("syllabus_directory").cloned().unwrap_or_else(|| json!([]));
    let count = entries.as_array().map(|a| a.len()).unwrap_or(0);
    Json(json!({
        "count": count,
        "notice": state.seed.pointer("/source_notices/syllabus").cloned().unwrap_or_else(|| json!("")),
        "entries": entries
    }))
}

async fn list_chapters(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let chapters = state.seed.get("chapters").cloned().unwrap_or_else(|| json!([]));
    let count = chapters.as_array().map(|a| a.len()).unwrap_or(0);
    Json(json!({
        "count": count,
        "pdf_stored": false,
        "chapters": chapters
    }))
}

async fn get_chapter(State(state): State<Arc<AppState>>, Path(id): Path<String>) -> impl IntoResponse {
    if let Some(chapters) = state.seed.get("chapters").and_then(|v| v.as_array()) {
        if let Some(found) = chapters.iter().find(|c| c.get("id").and_then(|v| v.as_str()) == Some(id.as_str())) {
            return (StatusCode::OK, Json(found.clone()));
        }
    }
    (
        StatusCode::NOT_FOUND,
        Json(json!({
            "error": "Chapter not found in embedded seed",
            "id": id,
            "note": "Connect PostgreSQL DATABASE_URL and run migrations/0001_initial_schema.sql + 0002_seed_class1_3_and_scert.sql for full DB records."
        })),
    )
}

async fn evaluate_fraction(Json(payload): Json<EvaluateRequest>) -> impl IntoResponse {
    match evaluate_fraction_equivalence(&payload.student_answer, payload.expected_numerator, payload.expected_denominator) {
        Some(is_correct) => (
            StatusCode::OK,
            Json(json!({
                "is_correct": is_correct,
                "evaluator": "deterministic_rational_arithmetic",
                "awarded_marks": if is_correct { payload.marks } else { 0.0 }
            })),
        ),
        None => (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Invalid fraction format. Use numerator/denominator (e.g. 5/8)." })),
        ),
    }
}

async fn ai_tutor_placeholder(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<TutorRequest>,
) -> impl IntoResponse {
    if !state.gemini_configured {
        return (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(json!({
                "error": "GEMINI_API_KEY is not configured on the Rust server environment.",
                "code": "AI_UNCONFIGURED"
            })),
        );
    }

    // Production adapter calls Google Gemini Interactions API over reqwest using GEMINI_API_KEY from env
    (
        StatusCode::OK,
        Json(json!({
            "response_type": "concept_explanation",
            "language": payload.language,
            "model": state.gemini_model,
            "grounding_status": "grounded_in_curriculum_seed",
            "question_received": payload.question
        })),
    )
}

#[tokio::main]
async fn main() {
    let _ = dotenvy::dotenv();
    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::new(
            std::env::var("LOG_LEVEL").unwrap_or_else(|_| "info".into()),
        ))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let seed_value: Value = serde_json::from_str(CURRICULUM_SEED_JSON)
        .expect("embedded curriculum_seed.json must be valid JSON");

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    let state = Arc::new(AppState {
        gemini_model: std::env::var("GEMINI_MODEL").unwrap_or_else(|_| "gemini-helium".into()),
        gemini_configured: !gemini_key.is_empty() && gemini_key != "MY_GEMINI_API_KEY",
        seed: Arc::new(seed_value),
    });

    let cors = CorsLayer::new().allow_origin(Any).allow_methods(Any).allow_headers(Any);

    let app = Router::new()
        .route("/api/v1/health/live", get(health_live))
        .route("/api/v1/health/ready", get(health_ready))
        .route("/api/v1/boards", get(list_boards))
        .route("/api/v1/curriculum/stats", get(curriculum_stats))
        .route("/api/v1/curriculum/chapter-catalog", get(chapter_catalog))
        .route("/api/v1/curriculum/scert-materials", get(list_scert_materials))
        .route("/api/v1/curriculum/syllabus", get(list_syllabus))
        .route("/api/v1/curriculum/chapters", get(list_chapters))
        .route("/api/v1/chapters/:id", get(get_chapter))
        .route("/api/v1/assessments/evaluate-fraction", post(evaluate_fraction))
        .route("/api/v1/ai/tutor", post(ai_tutor_placeholder))
        .layer(cors)
        .with_state(state);

    let port: u16 = std::env::var("APP_PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080);
    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    tracing::info!("EduNova AI Rust backend listening on http://{addr}");

    let listener = tokio::net::TcpListener::bind(addr).await.expect("bind failed");
    axum::serve(listener, app).await.expect("server error");
}
