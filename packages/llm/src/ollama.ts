import axios, { AxiosError } from "axios";

export function ollamaBaseUrl(): string {
  return (process.env.OLLAMA_BASE_URL ?? "http://localhost:11434").replace(/\/$/, "");
}

export function ollamaRequestTimeoutMs(): number {
  const raw = process.env.OLLAMA_REQUEST_TIMEOUT_MS;
  if (raw !== undefined && raw !== "") {
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 1000) return n;
  }
  return 600_000;
}

export function ollamaPrecheckTimeoutMs(): number {
  const raw = process.env.OLLAMA_PRECHECK_TIMEOUT_MS;
  if (raw !== undefined && raw !== "") {
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 500) return n;
  }
  return 8000;
}

export async function ollamaPrecheck(baseUrl: string, model: string): Promise<void> {
  const timeoutMs = ollamaPrecheckTimeoutMs();
  await axios.get(`${baseUrl}/api/tags`, { timeout: timeoutMs });
}

export interface GenerateOptions {
  model: string;
  prompt: string;
  stream?: boolean;
  numPredict?: number;
}

export async function ollamaGenerate(options: GenerateOptions): Promise<string> {
  const baseUrl = ollamaBaseUrl();
  const timeoutMs = ollamaRequestTimeoutMs();
  const model = options.model || process.env.OLLAMA_MODEL_STRUCTURE || "llama3.2:3b";

  await ollamaPrecheck(baseUrl, model);

  const body: Record<string, unknown> = {
    model,
    prompt: options.prompt,
    stream: options.stream ?? false
  };
  if (options.numPredict !== undefined) {
    body.options = { num_predict: options.numPredict };
  } else if (process.env.OLLAMA_NUM_PREDICT?.trim()) {
    const n = Number(process.env.OLLAMA_NUM_PREDICT);
    if (Number.isFinite(n) && n > 0) {
      body.options = { num_predict: Math.min(n, 100_000) };
    }
  }

  const { data } = await axios.post(`${baseUrl}/api/generate`, body, { timeout: timeoutMs });
  return typeof data?.response === "string" ? data.response : "";
}

export type CallOllamaJsonOptions = {
  model?: string;
  numPredict?: number;
};

export async function callOllamaJson<T>(
  schema: { parse: (data: unknown) => T },
  systemPrompt: string,
  userPayload: string,
  options?: CallOllamaJsonOptions
): Promise<T> {
  const prompt = `${systemPrompt}\n\n---USER_INPUT_START---\n${userPayload}\n---USER_INPUT_END---\n\nResponda APENAS com JSON válido, sem markdown.`;
  const model =
    options?.model ?? process.env.OLLAMA_MODEL_STRUCTURE ?? "llama3.2:3b";
  const raw = await ollamaGenerate({
    model,
    prompt,
    numPredict: options?.numPredict ?? 1024
  });
  const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("Ollama não retornou JSON válido");
  }
  return schema.parse(parsed);
}
