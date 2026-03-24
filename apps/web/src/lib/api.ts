const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3101";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("access_token");
}

export function getStoredOrganizationId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("organization_id");
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { json?: unknown } = {}
): Promise<T> {
  const { json, ...rest } = options;
  const headers = new Headers(rest.headers);
  headers.set("Content-Type", "application/json");
  const token = getStoredToken();
  const org = getStoredOrganizationId();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (org) {
    headers.set("X-Organization-Id", org);
  }
  const body = json !== undefined ? JSON.stringify(json) : rest.body;
  const res = await fetch(`${base}${path}`, { ...rest, headers, body });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export type AskStreamEvent = {
  type: string;
  answer?: string;
  message?: string;
  usedOllama?: boolean;
  summary?: unknown;
};

/** Consome `POST /ai/ask-stream` (SSE). */
export async function postAiAskStream(
  question: string,
  from: string,
  to: string,
  onEvent: (ev: AskStreamEvent) => void
): Promise<void> {
  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  const token = getStoredToken();
  const org = getStoredOrganizationId();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (org) headers.set("X-Organization-Id", org);
  const res = await fetch(`${base}/ai/ask-stream`, {
    method: "POST",
    headers,
    body: JSON.stringify({ question, from, to })
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error("Resposta sem stream");
  }
  const dec = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += dec.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const block of parts) {
      const line = block.trim();
      if (!line.startsWith("data:")) continue;
      const raw = line.slice(5).trim();
      try {
        onEvent(JSON.parse(raw) as AskStreamEvent);
      } catch {
        /* linha inválida */
      }
    }
  }
}

export async function downloadReportCsv(from: string, to: string, filename = "transactions.csv") {
  const headers = new Headers();
  const token = getStoredToken();
  const org = getStoredOrganizationId();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (org) headers.set("X-Organization-Id", org);
  const q = new URLSearchParams({ from, to });
  const res = await fetch(`${base}/reports/export.csv?${q}`, { headers });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
