use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct LrcLine {
    pub time_sec: f64,
    pub text: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LrcParseRequest {
    pub lrc_text: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LrcParseResponse {
    pub title: Option<String>,
    pub lines: Vec<LrcLine>,
    pub line_count: usize,
    pub formatted_lrc: String,
}

/// Formats seconds as `[mm:ss.cc]` using integer centiseconds to prevent float truncation bugs.
pub fn format_lrc_time(seconds: f64) -> String {
    let clamped = if seconds.is_finite() && seconds > 0.0 {
        seconds
    } else {
        0.0
    };
    let total_cs = (clamped * 100.0).round() as u64;
    let mins = total_cs / 6000;
    let secs = (total_cs % 6000) / 100;
    let cs = total_cs % 100;
    format!("[{mins:02}:{secs:02}.{cs:02}]")
}

/// Parses one timestamp tag such as `01:23.45` or `01:23.450` into seconds.
fn parse_timestamp_tag(inner: &str) -> Option<f64> {
    let (min_str, rest) = inner.split_once(':')?;
    let mins: u64 = min_str.trim().parse().ok()?;
    let (sec_str, frac_str) = match rest.split_once('.') {
        Some((s, f)) => (s, Some(f)),
        None => (rest, None),
    };
    let secs: u64 = sec_str.trim().parse().ok()?;
    if secs >= 60 {
        return None;
    }
    let frac_sec = match frac_str {
        Some(f) if !f.is_empty() && f.chars().all(|c| c.is_ascii_digit()) => {
            let divisor = 10_f64.powi(f.len() as i32);
            f.parse::<f64>().ok()? / divisor
        }
        Some(_) => return None,
        None => 0.0,
    };
    let total = (mins as f64) * 60.0 + (secs as f64) + frac_sec;
    Some((total * 100.0).round() / 100.0)
}

/// Parses portable `.lrc` content into sorted lyric lines plus optional `[ti:...]` title.
pub fn parse_lrc(lrc_text: &str) -> LrcParseResponse {
    let mut title: Option<String> = None;
    let mut lines: Vec<LrcLine> = Vec::new();

    for raw in lrc_text.lines() {
        let mut rest = raw.trim();
        if rest.is_empty() {
            continue;
        }
        if let Some(stripped) = rest.strip_prefix("[ti:").and_then(|s| s.strip_suffix(']')) {
            let t = stripped.trim();
            if !t.is_empty() {
                title = Some(t.to_string());
            }
            continue;
        }

        let mut tags: Vec<f64> = Vec::new();
        while let Some(after_open) = rest.strip_prefix('[') {
            if let Some(close_idx) = after_open.find(']') {
                let inside = &after_open[..close_idx];
                if let Some(ts) = parse_timestamp_tag(inside) {
                    tags.push(ts);
                    rest = after_open[close_idx + 1..].trim_start();
                    continue;
                }
            }
            break;
        }

        let lyric = rest.trim();
        if !tags.is_empty() && !lyric.is_empty() {
            for ts in tags {
                lines.push(LrcLine {
                    time_sec: ts,
                    text: lyric.to_string(),
                });
            }
        }
    }

    lines.sort_by(|a, b| a.time_sec.total_cmp(&b.time_sec));
    let formatted_lrc = export_lrc(title.as_deref(), &lines);
    let line_count = lines.len();

    LrcParseResponse {
        title,
        lines,
        line_count,
        formatted_lrc,
    }
}

/// Serializes timed lines back into canonical `.lrc` format.
pub fn export_lrc(title: Option<&str>, lines: &[LrcLine]) -> String {
    let mut out = String::with_capacity(lines.len() * 48 + 32);
    if let Some(t) = title.filter(|s| !s.trim().is_empty()) {
        out.push_str("[ti:");
        out.push_str(t.trim());
        out.push_str("]\n");
    }
    for line in lines {
        out.push_str(&format_lrc_time(line.time_sec));
        out.push(' ');
        out.push_str(line.text.trim());
        out.push('\n');
    }
    out.trim_end().to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn format_lrc_time_avoids_float_truncation() {
        assert_eq!(format_lrc_time(1.2), "[00:01.20]");
        assert_eq!(format_lrc_time(65.05), "[01:05.05]");
        assert_eq!(format_lrc_time(-3.0), "[00:00.00]");
    }

    #[test]
    fn parse_and_roundtrip_lrc() {
        let input = "[ti:Twinkle Twinkle]\n[00:04.50] Little star\n[00:01.20] Twinkle twinkle";
        let parsed = parse_lrc(input);
        assert_eq!(parsed.title.as_deref(), Some("Twinkle Twinkle"));
        assert_eq!(parsed.line_count, 2);
        assert_eq!(parsed.lines[0].text, "Twinkle twinkle");
        assert_eq!(parsed.lines[1].text, "Little star");
        assert!(parsed.formatted_lrc.contains("[00:01.20] Twinkle twinkle"));
    }
}
