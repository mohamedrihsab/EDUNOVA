/// Deterministic exact rational arithmetic evaluator (never uses eval or floating rounding errors).
pub fn parse_fraction(raw: &str) -> Option<(i64, i64)> {
    let cleaned: String = raw.chars().filter(|c| !c.is_whitespace()).collect();
    if let Some((n_str, d_str)) = cleaned.split_once('/') {
        let n = n_str.parse::<i64>().ok()?;
        let d = d_str.parse::<i64>().ok()?;
        if d == 0 {
            return None;
        }
        Some((n, d))
    } else {
        let n = cleaned.parse::<i64>().ok()?;
        Some((n, 1))
    }
}

pub fn evaluate_fraction_equivalence(raw: &str, expected_n: i64, expected_d: i64) -> Option<bool> {
    if expected_d == 0 {
        return None;
    }
    let (n, d) = parse_fraction(raw)?;
    Some(n.checked_mul(expected_d)? == expected_n.checked_mul(d)?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn checks_equivalent_fractions() {
        assert_eq!(evaluate_fraction_equivalence("2/4", 1, 2), Some(true));
        assert_eq!(evaluate_fraction_equivalence("6/8", 3, 4), Some(true));
        assert_eq!(evaluate_fraction_equivalence("5/8", 5, 8), Some(true));
        assert_eq!(evaluate_fraction_equivalence("5/16", 5, 8), Some(false));
        assert_eq!(evaluate_fraction_equivalence("3/0", 1, 2), None);
    }
}
