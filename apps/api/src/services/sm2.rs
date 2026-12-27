use crate::domain::models::{Sm2ReviewRequest, Sm2ReviewResponse};

const P_LEARN: f64 = 0.18;
const P_SLIP: f64 = 0.10;
const P_GUESS: f64 = 0.20;

/// Bayesian Knowledge Tracing (BKT-lite) mastery probability update.
pub fn update_bkt_mastery(prior: f64, is_correct: bool) -> f64 {
    let p_l = prior.clamp(0.05, 0.99);
    let posterior = if is_correct {
        let num = p_l * (1.0 - P_SLIP);
        let den = num + (1.0 - p_l) * P_GUESS;
        if den > 0.0 { num / den } else { p_l }
    } else {
        let num = p_l * P_SLIP;
        let den = num + (1.0 - p_l) * (1.0 - P_GUESS);
        if den > 0.0 { num / den } else { p_l }
    };
    let next = posterior + (1.0 - posterior) * P_LEARN;
    ((next.clamp(0.05, 0.99)) * 1000.0).round() / 1000.0
}

/// Canonical SM-2 spaced repetition + BKT-lite update engine.
pub fn apply_sm2_review(req: &Sm2ReviewRequest) -> Sm2ReviewResponse {
    let q = req.quality.min(5);
    let prev_ease = req.ease.clamp(1.3, 3.2);
    let mut repetitions = req.repetitions;
    let mut interval_days = req.interval_days;
    let mut lapses = req.lapses;
    let mut ease = prev_ease;

    if q < 3 {
        repetitions = 0;
        interval_days = 1;
        lapses = lapses.saturating_add(1);
        ease = (ease - 0.2).max(1.3);
    } else {
        interval_days = match repetitions {
            0 => 1,
            1 => 6,
            _ => ((interval_days as f64) * ease).round().max(1.0) as u32,
        };
        if q == 3 {
            interval_days = ((interval_days as f64) * 0.8).round().max(1.0) as u32;
        } else if q == 5 {
            interval_days = ((interval_days as f64) * 1.25).round().max(1.0) as u32;
        }
        repetitions = repetitions.saturating_add(1);
        let diff = (5 - q) as f64;
        ease = (ease + (0.1 - diff * (0.08 + diff * 0.02))).clamp(1.3, 3.2);
    }

    ease = (ease * 100.0).round() / 100.0;
    let delta_ease = ((ease - prev_ease) * 100.0).round() / 100.0;
    let mastery_prob = update_bkt_mastery(req.mastery_prob, q >= 3);

    let status = if repetitions >= 4 && mastery_prob >= 0.85 {
        "Mastered"
    } else if repetitions >= 2 && ease >= 2.3 {
        "Strong"
    } else if lapses > 0 && repetitions <= 1 {
        "Relearning"
    } else {
        "Learning"
    };

    Sm2ReviewResponse {
        repetitions,
        interval_days,
        ease,
        lapses,
        mastery_prob,
        delta_ease,
        status,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn progresses_interval_on_good_recall() {
        let r1 = apply_sm2_review(&Sm2ReviewRequest {
            repetitions: 0,
            interval_days: 0,
            ease: 2.5,
            lapses: 0,
            mastery_prob: 0.25,
            quality: 4,
        });
        assert_eq!(r1.interval_days, 1);
        assert_eq!(r1.repetitions, 1);

        let r2 = apply_sm2_review(&Sm2ReviewRequest {
            repetitions: r1.repetitions,
            interval_days: r1.interval_days,
            ease: r1.ease,
            lapses: r1.lapses,
            mastery_prob: r1.mastery_prob,
            quality: 4,
        });
        assert_eq!(r2.interval_days, 6);
        assert!(r2.mastery_prob > r1.mastery_prob);
    }

    #[test]
    fn resets_interval_on_lapse() {
        let r = apply_sm2_review(&Sm2ReviewRequest {
            repetitions: 3,
            interval_days: 14,
            ease: 2.5,
            lapses: 0,
            mastery_prob: 0.8,
            quality: 1,
        });
        assert_eq!(r.repetitions, 0);
        assert_eq!(r.interval_days, 1);
        assert_eq!(r.lapses, 1);
    }
}
