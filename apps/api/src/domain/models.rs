use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum Role {
    SuperAdmin,
    Supervisor,
    Student,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StudentProfile {
    pub id: Uuid,
    pub organization_id: Uuid,
    pub preferred_name: String,
    pub grade: i16,
    pub board_id: String,
    pub medium: String,
    pub voice_enabled: bool,
    pub ai_chat_enabled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TutorRequest {
    pub question: String,
    #[serde(default = "default_language")]
    pub language: String,
    #[serde(default = "default_mode")]
    pub mode: String,
    #[serde(default = "default_grade")]
    pub grade: i16,
    #[serde(default)]
    pub subject: Option<String>,
    #[serde(default)]
    pub chapter: Option<String>,
}

fn default_language() -> String {
    "en-IN".to_string()
}

fn default_mode() -> String {
    "explain".to_string()
}

fn default_grade() -> i16 {
    6
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EvaluateRequest {
    pub student_answer: String,
    pub expected_numerator: i64,
    pub expected_denominator: i64,
    pub marks: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RubricEvaluateRequest {
    pub question: String,
    pub student_answer: String,
    pub reference_answer: String,
    #[serde(default = "default_grade")]
    pub grade: i16,
    #[serde(default = "default_max_marks")]
    pub max_marks: f64,
}

fn default_max_marks() -> f64 {
    5.0
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RubricEvaluateResponse {
    pub awarded_marks: f64,
    pub max_marks: f64,
    pub percentage: u32,
    pub feedback: String,
    pub matched_concepts: Vec<String>,
    pub missing_concepts: Vec<String>,
    pub needs_supervisor_review: bool,
    pub evaluator: &'static str,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Sm2ReviewRequest {
    pub repetitions: u32,
    pub interval_days: u32,
    pub ease: f64,
    pub lapses: u32,
    pub mastery_prob: f64,
    /// SM-2 recall quality: 0..=5 (1=Again, 3=Hard, 4=Good, 5=Easy)
    pub quality: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Sm2ReviewResponse {
    pub repetitions: u32,
    pub interval_days: u32,
    pub ease: f64,
    pub lapses: u32,
    pub mastery_prob: f64,
    pub delta_ease: f64,
    pub status: &'static str,
}
