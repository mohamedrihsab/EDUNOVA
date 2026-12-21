use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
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
    pub language: String,
    pub mode: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EvaluateRequest {
    pub student_answer: String,
    pub expected_numerator: i64,
    pub expected_denominator: i64,
    pub marks: f64,
}
