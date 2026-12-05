import { supabase } from "@/lib/supabase";

export const MEDHA_REFRESH_EVENT = "medha:realtime-refresh";

export function triggerRealtimeRefresh(scope: string = "all") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(MEDHA_REFRESH_EVENT, { detail: { scope } }));
  }
}

function isJwtExpiringSoon(token: string, bufferSeconds: number = 60): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp !== "number") return false;
    return payload.exp <= Math.floor(Date.now() / 1000) + bufferSeconds;
  } catch {
    return false;
  }
}

export async function getAuthToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem("medha_token");
  if (stored && stored !== "google_oauth_session_active" && !isJwtExpiringSoon(stored)) {
    return stored;
  }

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      localStorage.setItem("medha_token", session.access_token);
      return session.access_token;
    }
  } catch {
    // ignore
  }
  return stored && stored !== "google_oauth_session_active" ? stored : null;
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, headers: customHeaders, body, ...rest } = options;
  const headers = new Headers(customHeaders || {});

  if (!(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = await getAuthToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const normalizedPath = path.startsWith("/api/v1")
    ? path
    : `/api/v1${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(normalizedPath, {
    ...rest,
    headers,
    body,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      detail = errBody.detail || errBody.error || detail;
    } catch {
      // ignore
    }
    const err = new Error(detail) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json();
  }
  return (await res.text()) as unknown as T;
}

export async function apiStream(
  path: string,
  payload: unknown,
  onChunk: (text: string) => void
): Promise<void> {
  const token = await getAuthToken();
  const headers = new Headers({ "Content-Type": "application/json" });
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith("/api/v1")
    ? path
    : `/api/v1${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(normalizedPath, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok || !res.body) {
    throw new Error(`Streaming failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}
