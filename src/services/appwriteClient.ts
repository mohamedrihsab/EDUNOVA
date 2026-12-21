import type { PersistedEduNovaState } from '../types/edunova';
import { getAuthHeaders, getAuthToken } from './authService';

let serverAppwriteAvailable: boolean | null = null;

export function isAppwriteConfigured(): boolean {
  // Always allow one lightweight check against our server-side /api/v1/workspace route
  return serverAppwriteAvailable !== false;
}

export async function loadWorkspaceFromAppwrite(
  workspaceKey: string,
): Promise<PersistedEduNovaState | null> {
  if (!getAuthToken()) return null;
  try {
    const res = await fetch(`/api/v1/workspace?key=${encodeURIComponent(workspaceKey)}`, {
      headers: { ...getAuthHeaders() },
    });
    if (res.status === 503) {
      serverAppwriteAvailable = false;
      return null;
    }
    if (!res.ok) return null;
    const json = (await res.json()) as { configured?: boolean; state?: PersistedEduNovaState | null };
    serverAppwriteAvailable = Boolean(json.configured);
    return json.state ?? null;
  } catch {
    serverAppwriteAvailable = false;
    return null;
  }
}

export async function saveWorkspaceToAppwrite(
  workspaceKey: string,
  state: PersistedEduNovaState,
): Promise<boolean> {
  if (serverAppwriteAvailable === false || !getAuthToken()) return false;
  try {
    const res = await fetch('/api/v1/workspace', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ workspaceKey, state }),
    });
    if (res.status === 503) {
      serverAppwriteAvailable = false;
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}
