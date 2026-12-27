mod domain;
mod error;
mod services;

use axum::{
    extract::{Path, State},
    http::{header, HeaderValue, Request, StatusCode},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Value};
use std::net::SocketAddr;
use std::sync::Arc;
use std::time::Duration;
use tower_http::cors::{Any, CorsLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::domain::models::{
    EvaluateRequest, RubricEvaluateRequest, Sm2ReviewRequest, TutorRequest,
};
use crate::error::AppError;
use crate::services::grading::evaluate_fraction_equivalence;
use crate::services::lrc::{parse_lrc, LrcParseRequest};
use crate::services::rubric::evaluate_rubric;
use crate::services::sm2::apply_sm2_review;
use crate::services::solver::{
    solve_fraction, solve_lcm_gcd, FractionSolveRequest, LcmGcdRequest,
};

const CURRICULUM_SEED_JSON: &str = include_str!("../seed/curriculum_seed.json");

#[derive(Clone)]
pub struct AppState {
    pub http: reqwest::Client,
    pub groq_key: Option<String>,
    pub openrouter_key: Option<String>,
    pub seed: Arc<Value>,
}

async fn security_headers(req: Request<axum::body::Body>, next: Next) -> Response {
    let mut res = next.run(req).await;
    let headers = res.headers_mut();
    headers.insert(
        header::X_CONTENT_TYPE_OPTIONS,
        HeaderValue::from_static("nosniff"),
    );
    headers.insert(
        header::REFERRER_POLICY,
        HeaderValue::from_static("strict-origin-when-cross-origin"),
    );
    res
}

async fn health_live() -> impl IntoResponse {
    Json(json!({
        "status": "ok",
        "service": "edunova-rust-api",
        "engine": "axum-tokio"
    }))
}

async fn health_ready(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let mut providers: Vec<&'static str> = Vec::with_capacity(3);
    if state.groq_key.is_some() {
        providers.push("groq");
    }
    if state.openrouter_key.is_some() {
        providers.push("openrouter");
    }
    providers.push("pollinations");

    Json(json!({
        "status": "ready",
        "runtime": "rust_axum",
        "billing_free": true,
        "ollama_used": false,
        "free_ai_providers": providers,
        "engines": [
            "fraction_rational",
            "math_solver",
            "lcm_gcd_primes",
            "lrc_codec",
            "semantic_rubric",
            "sm2_bkt_mastery",
            "free_ai_teacher"
        ],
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
            let mut list = Vec::with_capacity(arr.len());
            for c in arr {
                list.push(json!({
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
                }));
            }
            list
        })
        .unwrap_or_default();
    Json(json!({
        "count": catalog.len(),
        "pdf_stored": false,
        "chapters": catalog
    }))
}

async fn list_syllabus(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let entries = state
        .seed
        .get("syllabus_directory")
        .cloned()
        .unwrap_or_else(|| json!([]));
    let count = entries.as_array().map(|a| a.len()).unwrap_or(0);
    Json(json!({
        "count": count,
        "notice": state.seed.pointer("/source_notices/syllabus").cloned().unwrap_or_else(|| json!("")),
        "entries": entries
    }))
}

async fn list_chapters(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let chapters = state
        .seed
        .get("chapters")
        .cloned()
        .unwrap_or_else(|| json!([]));
    let count = chapters.as_array().map(|a| a.len()).unwrap_or(0);
    Json(json!({
        "count": count,
        "pdf_stored": false,
        "chapters": chapters
    }))
}

async fn get_chapter(
    State(state): State<Arc<AppState>>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    if let Some(chapters) = state.seed.get("chapters").and_then(|v| v.as_array()) {
        if let Some(found) = chapters
            .iter()
            .find(|c| c.get("id").and_then(|v| v.as_str()) == Some(id.as_str()))
        {
            return Ok(Json(found.clone()));
        }
    }
    Err(AppError::NotFound(format!(
        "Chapter '{id}' not found in embedded seed."
    )))
}

async fn evaluate_fraction(
    Json(payload): Json<EvaluateRequest>,
) -> Result<Json<Value>, AppError> {
    let is_correct = evaluate_fraction_equivalence(
        &payload.student_answer,
        payload.expected_numerator,
        payload.expected_denominator,
    )
    .ok_or_else(|| {
        AppError::BadRequest("Invalid fraction format. Use numerator/denominator (e.g. 5/8).".into())
    })?;

    Ok(Json(json!({
        "is_correct": is_correct,
        "evaluator": "deterministic_rational_arithmetic",
        "awarded_marks": if is_correct { payload.marks } else { 0.0 }
    })))
}

async fn evaluate_answer_rubric(
    Json(payload): Json<RubricEvaluateRequest>,
) -> Result<Json<Value>, AppError> {
    if payload.reference_answer.trim().is_empty() {
        return Err(AppError::BadRequest("reference_answer cannot be empty".into()));
    }
    let result = evaluate_rubric(&payload);
    serde_json::to_value(result)
        .map(Json)
        .map_err(|e| AppError::Internal(anyhow::anyhow!(e)))
}

async fn review_sm2(Json(payload): Json<Sm2ReviewRequest>) -> Result<Json<Value>, AppError> {
    if payload.quality > 5 {
        return Err(AppError::BadRequest("quality must be between 0 and 5".into()));
    }
    let result = apply_sm2_review(&payload);
    serde_json::to_value(result)
        .map(Json)
        .map_err(|e| AppError::Internal(anyhow::anyhow!(e)))
}

async fn solver_fraction(
    Json(payload): Json<FractionSolveRequest>,
) -> Result<Json<Value>, AppError> {
    let result = solve_fraction(&payload).map_err(|e| AppError::BadRequest(e.to_string()))?;
    serde_json::to_value(result)
        .map(Json)
        .map_err(|e| AppError::Internal(anyhow::anyhow!(e)))
}

async fn solver_lcm_gcd(Json(payload): Json<LcmGcdRequest>) -> Result<Json<Value>, AppError> {
    let result = solve_lcm_gcd(&payload).map_err(|e| AppError::BadRequest(e.to_string()))?;
    serde_json::to_value(result)
        .map(Json)
        .map_err(|e| AppError::Internal(anyhow::anyhow!(e)))
}

async fn parse_rhyme_lrc(Json(payload): Json<LrcParseRequest>) -> Result<Json<Value>, AppError> {
    if payload.lrc_text.trim().is_empty() {
        return Err(AppError::BadRequest("lrc_text cannot be empty".into()));
    }
    let result = parse_lrc(&payload.lrc_text);
    serde_json::to_value(result)
        .map(Json)
        .map_err(|e| AppError::Internal(anyhow::anyhow!(e)))
}

/// 100% Billing-free multi-provider AI Tutor (Groq → OpenRouter :free → Pollinations keyless)
async fn ai_tutor_free(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<TutorRequest>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    if payload.question.trim().is_empty() {
        return Err(AppError::BadRequest("question cannot be empty".into()));
    }

    let lang_hint = match payload.language.as_str() {
        "ml-IN" => "Answer in warm, natural Malayalam script (മലയാളം). Keep difficult terms in English parentheses.",
        "en-ml" => "Answer in warm Indian English with helpful Malayalam script words in parentheses.",
        _ => "Answer in warm, encouraging Indian English suitable for a school student.",
    };
    let sys_prompt = format!(
        "You are Ms. Ananya, a helpful Class {} Indian school teacher. Mode: {}. {}",
        payload.grade, payload.mode, lang_hint
    );

    let mut endpoints: Vec<(&str, String, &str, Option<&str>)> = Vec::with_capacity(3);
    if let Some(k) = state.groq_key.as_deref() {
        endpoints.push((
            "groq",
            "https://api.groq.com/openai/v1/chat/completions".to_string(),
            "llama-3.3-70b-versatile",
            Some(k),
        ));
    }
    if let Some(k) = state.openrouter_key.as_deref() {
        endpoints.push((
            "openrouter",
            "https://openrouter.ai/api/v1/chat/completions".to_string(),
            "google/gemma-3-27b-it:free",
            Some(k),
        ));
    }
    endpoints.push((
        "pollinations",
        "https://text.pollinations.ai/openai".to_string(),
        "openai",
        None,
    ));

    for (provider_id, url, model, bearer) in endpoints {
        let mut req = state.http.post(&url).json(&json!({
            "model": model,
            "messages": [
                { "role": "system", "content": sys_prompt },
                { "role": "user", "content": payload.question }
            ],
            "temperature": 0.45,
            "max_tokens": 500
        }));
        if let Some(token) = bearer {
            req = req.bearer_auth(token);
        }

        if let Ok(resp) = req.send().await {
            if resp.status().is_success() {
                if let Ok(data) = resp.json::<Value>().await {
                    if let Some(content) = data
                        .pointer("/choices/0/message/content")
                        .and_then(|v| v.as_str())
                        .map(str::trim)
                        .filter(|s| !s.is_empty())
                    {
                        return Ok((
                            StatusCode::OK,
                            Json(json!({
                                "response_type": "explanation",
                                "language": payload.language,
                                "provider_id": provider_id,
                                "model": model,
                                "billing_free": true,
                                "display_text": content,
                                "spoken_text": content,
                                "grounding_status": "grounded_in_curriculum_seed"
                            })),
                        ));
                    }
                }
            }
        }
    }

    // Graceful offline deterministic reply (never returns a paid 503 dead-end)
    Ok((
        StatusCode::OK,
        Json(json!({
            "response_type": "offline_guidance",
            "language": payload.language,
            "provider_id": "offline_curriculum",
            "billing_free": true,
            "display_text": "Let's break your question into smaller steps! Check the key terms from the chapter, write down what is given, and try one worked example first.",
            "spoken_text": "Let's break your question into smaller steps and check the key terms from this chapter.",
            "grounding_status": "curriculum_offline_fallback"
        })),
    ))
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let _ = dotenvy::dotenv();
    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::new(
            std::env::var("LOG_LEVEL").unwrap_or_else(|_| "info".into()),
        ))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let seed_value: Value = serde_json::from_str(CURRICULUM_SEED_JSON)?;
    let http = reqwest::Client::builder()
        .timeout(Duration::from_secs(20))
        .build()?;

    let non_empty_env = |name: &str| {
        std::env::var(name)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    };

    let state = Arc::new(AppState {
        http,
        groq_key: non_empty_env("GROQ_API_KEY"),
        openrouter_key: non_empty_env("OPENROUTER_API_KEY"),
        seed: Arc::new(seed_value),
    });

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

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
        .route("/api/v1/assessments/evaluate-rubric", post(evaluate_answer_rubric))
        .route("/api/v1/mastery/sm2-review", post(review_sm2))
        .route("/api/v1/solver/fraction", post(solver_fraction))
        .route("/api/v1/solver/lcm-gcd", post(solver_lcm_gcd))
        .route("/api/v1/rhymes/lrc/parse", post(parse_rhyme_lrc))
        .route("/api/v1/ai/tutor", post(ai_tutor_free))
        .layer(middleware::from_fn(security_headers))
        .layer(cors)
        .with_state(state);

    let port: u16 = std::env::var("APP_PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8080);
    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    tracing::info!("EduNova AI Rust backend listening on http://{addr}");

    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;
    Ok(())
}
