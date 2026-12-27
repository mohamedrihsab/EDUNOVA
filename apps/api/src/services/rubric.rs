use std::collections::HashSet;

use crate::domain::models::{RubricEvaluateRequest, RubricEvaluateResponse};
use crate::services::grading::parse_fraction;

const STOPWORDS: &[&str] = &[
    "the", "is", "am", "are", "was", "were", "be", "been", "have", "has", "had", "do", "does",
    "did", "will", "would", "can", "could", "a", "an", "and", "or", "but", "if", "to", "of", "in",
    "for", "on", "with", "at", "by", "from", "as", "it", "its", "they", "them", "their", "this",
    "that", "these", "those", "very", "just", "only", "when", "where", "how", "why", "what",
];

fn normalize_tokens(text: &str) -> Vec<String> {
    let stops: HashSet<&str> = STOPWORDS.iter().copied().collect();
    let mut out = Vec::with_capacity(16);
    for raw in text.split(|c: char| !c.is_alphanumeric() && c != '/' && c != '.') {
        let lower = raw.to_lowercase();
        if lower.len() >= 2 && !stops.contains(lower.as_str()) {
            out.push(lower);
        }
    }
    out
}

fn light_stem(word: &str) -> &str {
    if word.len() <= 4 {
        return word;
    }
    for suffix in ["ing", "tion", "sion", "ment", "ness", "ies", "es", "ed", "ly", "s"] {
        if let Some(stripped) = word.strip_suffix(suffix) {
            if stripped.len() >= 3 {
                return stripped;
            }
        }
    }
    word
}

fn parse_numeric_or_fraction(raw: &str) -> Option<f64> {
    let trimmed = raw.trim();
    if let Some((n, d)) = parse_fraction(trimmed) {
        return Some((n as f64) / (d as f64));
    }
    trimmed.parse::<f64>().ok()
}

/// Deterministic, zero-billing semantic rubric evaluator supporting exact fractions and key concepts.
pub fn evaluate_rubric(req: &RubricEvaluateRequest) -> RubricEvaluateResponse {
    let max_marks = req.max_marks.max(1.0);
    let stu_tokens = normalize_tokens(&req.student_answer);
    let ref_tokens_raw = normalize_tokens(&req.reference_answer);

    let mut seen = HashSet::with_capacity(ref_tokens_raw.len());
    let ref_unique: Vec<String> = ref_tokens_raw
        .into_iter()
        .filter(|t| seen.insert(t.clone()))
        .collect();

    if stu_tokens.is_empty() {
        return RubricEvaluateResponse {
            awarded_marks: 0.0,
            max_marks,
            percentage: 0,
            feedback: "Please write an answer before checking.".to_string(),
            matched_concepts: Vec::new(),
            missing_concepts: ref_unique.into_iter().take(4).collect(),
            needs_supervisor_review: false,
            evaluator: "rust_deterministic_rubric",
        };
    }

    let stu_stems: HashSet<&str> = stu_tokens.iter().map(|s| light_stem(s)).collect();
    let mut matched = Vec::with_capacity(ref_unique.len());
    let mut missing = Vec::with_capacity(ref_unique.len());

    for token in &ref_unique {
        let stem = light_stem(token);
        let found = stu_tokens.iter().any(|s| s == token) || stu_stems.contains(stem);
        if found {
            matched.push(token.clone());
        } else {
            missing.push(token.clone());
        }
    }

    let concept_ratio = if ref_unique.is_empty() {
        0.5
    } else {
        (matched.len() as f64) / (ref_unique.len() as f64)
    };

    let ref_num = parse_numeric_or_fraction(&req.reference_answer);
    let stu_num = parse_numeric_or_fraction(&req.student_answer);
    let has_numeric_ref = ref_num.is_some() && req.reference_answer.trim().len() <= 24;
    let exact_numeric = match (ref_num, stu_num) {
        (Some(r), Some(s)) => (r - s).abs() < 1e-4,
        _ => false,
    };

    let len_ratio = (stu_tokens.len() as f64 / ref_unique.len().clamp(3, 12) as f64).min(1.0);
    let mut score_ratio = if has_numeric_ref {
        if exact_numeric {
            1.0
        } else {
            concept_ratio * 0.45
        }
    } else {
        concept_ratio * 0.8 + len_ratio * 0.2
    };

    if req.student_answer.trim().eq_ignore_ascii_case(req.reference_answer.trim()) {
        score_ratio = 1.0;
    }

    let clamped = score_ratio.clamp(0.0, 1.0);
    let awarded_marks = (clamped * max_marks * 2.0).round() / 2.0;
    let percentage = ((awarded_marks / max_marks) * 100.0).round() as u32;

    let feedback = if percentage >= 85 {
        format!("Excellent work! You clearly understand this Class {} concept.", req.grade)
    } else if percentage >= 60 {
        "Good attempt! Adding one or two missing key terms will make your answer complete.".to_string()
    } else if percentage >= 35 {
        "You are on the right track. Review the missing concept words and try again.".to_string()
    } else {
        "Good try! Let's revise this concept together and rewrite in your own words.".to_string()
    };

    RubricEvaluateResponse {
        awarded_marks,
        max_marks,
        percentage,
        feedback,
        matched_concepts: matched.into_iter().take(8).collect(),
        missing_concepts: missing.into_iter().take(8).collect(),
        needs_supervisor_review: (35..=75).contains(&percentage) && !has_numeric_ref,
        evaluator: "rust_deterministic_rubric",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scores_conceptual_answer() {
        let res = evaluate_rubric(&RubricEvaluateRequest {
            question: "What is photosynthesis?".into(),
            student_answer: "Plants use sunlight water and carbon dioxide to make food".into(),
            reference_answer: "Green plants use sunlight, water, and carbon dioxide to produce food and oxygen.".into(),
            grade: 6,
            max_marks: 5.0,
        });
        assert!(res.percentage >= 60);
        assert!(!res.matched_concepts.is_empty());
    }

    #[test]
    fn scores_equivalent_fraction_numeric() {
        let res = evaluate_rubric(&RubricEvaluateRequest {
            question: "Simplify 4/8".into(),
            student_answer: "2/4".into(),
            reference_answer: "1/2".into(),
            grade: 5,
            max_marks: 2.0,
        });
        assert_eq!(res.percentage, 100);
    }
}
