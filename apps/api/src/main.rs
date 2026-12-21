mod domain;
mod services;

use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use serde_json::json;
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::cors::{Any, CorsLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::domain::models::{EvaluateRequest, TutorRequest};
use crate::services::grading::evaluate_fraction_equivalence;

#[derive(Clone)]
pub struct AppState {
    pub gemini_model: String,
    pub gemini_configured: bool,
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
        "database_configured": std::env::var("DATABASE_URL").is_ok()
    }))
}

async fn list_boards() -> impl IntoResponse {
    Json(json!([
        {
            "id": "kerala-scert",
            "name": "Kerala State SCERT",
            "authority": "SCERT Kerala",
            "academic_year": "2026-27",
            "curriculum_status": "demo_mapping_unverified"
        },
        {
            "id": "ncert-cbse",
            "name": "NCERT / CBSE",
            "authority": "NCERT (distinct from CBSE board)",
            "academic_year": "2026-27",
            "curriculum_status": "demo_mapping_unverified"
        }
    ]))
}

async fn get_chapter(Path(id): Path<String>) -> impl IntoResponse {
    Json(json!({
        "id": id,
        "source_status": "original_demo_unverified",
        "note": "Connect PostgreSQL DATABASE_URL and run migrations/0001_initial_schema.sql for live database-backed records."
    }))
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
            "grounding_status": "original_general_explanation",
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

    let gemini_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
    let state = Arc::new(AppState {
        gemini_model: std::env::var("GEMINI_MODEL").unwrap_or_else(|_| "gemini-helium".into()),
        gemini_configured: !gemini_key.is_empty() && gemini_key != "MY_GEMINI_API_KEY",
    });

    let cors = CorsLayer::new().allow_origin(Any).allow_methods(Any).allow_headers(Any);

    let app = Router::new()
        .route("/api/v1/health/live", get(health_live))
        .route("/api/v1/health/ready", get(health_ready))
        .route("/api/v1/boards", get(list_boards))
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
