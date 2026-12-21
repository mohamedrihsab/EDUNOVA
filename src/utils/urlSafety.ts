/**
 * Validates that a link URL uses an explicit http: or https: protocol.
 * Blocks javascript:, data:, vbscript:, and malformed schemes from untrusted fields.
 */
export function safeHttpUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
