use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum FractionOp {
    Add,
    Sub,
    Mul,
    Div,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FractionSolveRequest {
    pub a_num: i64,
    pub a_den: i64,
    pub b_num: i64,
    pub b_den: i64,
    pub op: FractionOp,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FractionSolveResponse {
    pub numerator: i64,
    pub denominator: i64,
    pub simplified: String,
    pub decimal: f64,
    pub steps: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LcmGcdRequest {
    pub a: u64,
    pub b: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LcmGcdResponse {
    pub gcd: u64,
    pub lcm: u64,
    pub prime_factors_a: Vec<u64>,
    pub prime_factors_b: Vec<u64>,
    pub steps: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SolverError {
    ZeroDenominator,
    DivisionByZero,
    ZeroInput,
    Overflow,
}

impl std::fmt::Display for SolverError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            SolverError::ZeroDenominator => write!(f, "Denominator cannot be zero."),
            SolverError::DivisionByZero => write!(f, "Cannot divide by a zero fraction."),
            SolverError::ZeroInput => write!(f, "Both numbers must be positive integers."),
            SolverError::Overflow => write!(f, "Integer overflow while computing result."),
        }
    }
}

/// Euclidean greatest common divisor using non-negative magnitudes.
pub fn gcd_u64(mut a: u64, mut b: u64) -> u64 {
    while b != 0 {
        let r = a % b;
        a = b;
        b = r;
    }
    a
}

/// Least common multiple guarded against overflow via division before multiplication.
pub fn lcm_u64(a: u64, b: u64) -> Result<u64, SolverError> {
    if a == 0 || b == 0 {
        return Err(SolverError::ZeroInput);
    }
    let g = gcd_u64(a, b);
    (a / g).checked_mul(b).ok_or(SolverError::Overflow)
}

/// Returns prime factorization in non-decreasing order.
pub fn prime_factors(mut n: u64) -> Vec<u64> {
    let mut factors = Vec::new();
    if n < 2 {
        return factors;
    }
    while n % 2 == 0 {
        factors.push(2);
        n /= 2;
    }
    let mut d = 3u64;
    while d.saturating_mul(d) <= n {
        while n % d == 0 {
            factors.push(d);
            n /= d;
        }
        d += 2;
    }
    if n > 1 {
        factors.push(n);
    }
    factors
}

fn simplify_signed(num: i64, den: i64) -> Result<(i64, i64), SolverError> {
    if den == 0 {
        return Err(SolverError::ZeroDenominator);
    }
    if num == 0 {
        return Ok((0, 1));
    }
    let sign = if (num < 0) ^ (den < 0) { -1 } else { 1 };
    let an = num.unsigned_abs();
    let ad = den.unsigned_abs();
    let g = gcd_u64(an, ad);
    let sn = i64::try_from(an / g).map_err(|_| SolverError::Overflow)?;
    let sd = i64::try_from(ad / g).map_err(|_| SolverError::Overflow)?;
    Ok((sn * sign, sd))
}

/// Exact rational arithmetic solver with step-by-step explanations.
pub fn solve_fraction(req: &FractionSolveRequest) -> Result<FractionSolveResponse, SolverError> {
    if req.a_den == 0 || req.b_den == 0 {
        return Err(SolverError::ZeroDenominator);
    }

    let mut steps = Vec::with_capacity(4);
    let (raw_num, raw_den) = match req.op {
        FractionOp::Add | FractionOp::Sub => {
            let n1 = req.a_num.checked_mul(req.b_den).ok_or(SolverError::Overflow)?;
            let n2 = req.b_num.checked_mul(req.a_den).ok_or(SolverError::Overflow)?;
            let common = req.a_den.checked_mul(req.b_den).ok_or(SolverError::Overflow)?;
            steps.push(format!(
                "Find a common denominator: {} × {} = {}",
                req.a_den, req.b_den, common
            ));
            let res_num = match req.op {
                FractionOp::Add => {
                    steps.push(format!("Add numerators: {n1} + {n2}"));
                    n1.checked_add(n2).ok_or(SolverError::Overflow)?
                }
                FractionOp::Sub => {
                    steps.push(format!("Subtract numerators: {n1} - {n2}"));
                    n1.checked_sub(n2).ok_or(SolverError::Overflow)?
                }
                _ => unreachable!(),
            };
            (res_num, common)
        }
        FractionOp::Mul => {
            let n = req.a_num.checked_mul(req.b_num).ok_or(SolverError::Overflow)?;
            let d = req.a_den.checked_mul(req.b_den).ok_or(SolverError::Overflow)?;
            steps.push(format!(
                "Multiply numerators ({} × {} = {n}) and denominators ({} × {} = {d})",
                req.a_num, req.b_num, req.a_den, req.b_den
            ));
            (n, d)
        }
        FractionOp::Div => {
            if req.b_num == 0 {
                return Err(SolverError::DivisionByZero);
            }
            let n = req.a_num.checked_mul(req.b_den).ok_or(SolverError::Overflow)?;
            let d = req.a_den.checked_mul(req.b_num).ok_or(SolverError::Overflow)?;
            steps.push(format!(
                "Multiply by reciprocal: ({}/{}) × ({}/{})",
                req.a_num, req.a_den, req.b_den, req.b_num
            ));
            (n, d)
        }
    };

    let (sn, sd) = simplify_signed(raw_num, raw_den)?;
    let simplified = if sd == 1 {
        format!("{sn}")
    } else {
        format!("{sn}/{sd}")
    };
    steps.push(format!("Simplify {raw_num}/{raw_den} → {simplified}"));
    let decimal = ((sn as f64 / sd as f64) * 10000.0).round() / 10000.0;

    Ok(FractionSolveResponse {
        numerator: sn,
        denominator: sd,
        simplified,
        decimal,
        steps,
    })
}

/// Computes GCD, LCM, and prime factorizations with step-by-step output.
pub fn solve_lcm_gcd(req: &LcmGcdRequest) -> Result<LcmGcdResponse, SolverError> {
    if req.a == 0 || req.b == 0 {
        return Err(SolverError::ZeroInput);
    }
    let g = gcd_u64(req.a, req.b);
    let l = lcm_u64(req.a, req.b)?;
    let pf_a = prime_factors(req.a);
    let pf_b = prime_factors(req.b);

    let mut steps = Vec::with_capacity(3);
    steps.push(format!("GCD({}, {}) = {g}", req.a, req.b));
    steps.push(format!("LCM({}, {}) = ({} ÷ {g}) × {} = {l}", req.a, req.b, req.a, req.b));
    steps.push(format!(
        "Prime factors: {} = {:?}, {} = {:?}",
        req.a, pf_a, req.b, pf_b
    ));

    Ok(LcmGcdResponse {
        gcd: g,
        lcm: l,
        prime_factors_a: pf_a,
        prime_factors_b: pf_b,
        steps,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn fraction_add_simplifies() {
        let res = solve_fraction(&FractionSolveRequest {
            a_num: 1,
            a_den: 4,
            b_num: 1,
            b_den: 4,
            op: FractionOp::Add,
        });
        assert!(res.is_ok());
        if let Ok(r) = res {
            assert_eq!(r.simplified, "1/2");
            assert_eq!((r.numerator, r.denominator), (1, 2));
        }
    }

    #[test]
    fn fraction_div_by_zero_errors() {
        let res = solve_fraction(&FractionSolveRequest {
            a_num: 3,
            a_den: 4,
            b_num: 0,
            b_den: 5,
            op: FractionOp::Div,
        });
        assert_eq!(res.err(), Some(SolverError::DivisionByZero));
    }

    #[test]
    fn lcm_gcd_and_primes_work() {
        let res = solve_lcm_gcd(&LcmGcdRequest { a: 12, b: 18 });
        assert!(res.is_ok());
        if let Ok(r) = res {
            assert_eq!(r.gcd, 6);
            assert_eq!(r.lcm, 36);
            assert_eq!(r.prime_factors_a, vec![2, 2, 3]);
            assert_eq!(r.prime_factors_b, vec![2, 3, 3]);
        }
    }
}
