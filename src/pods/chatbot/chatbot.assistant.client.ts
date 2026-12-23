import type { AssistantRequest } from "./chatbot.assistant.schema";

// Lado del navegador de `/api/chat` (AC-21).

/** Por encima de lo que tarda el servidor en rendirse (openrouter.ts): lo normal es que avise él. */
const SILENCE_TIMEOUT_MS = 30_000;

const FAILURES = {
  unavailable: "El asistente no está disponible ahora mismo.",
  timeout: "El asistente está tardando demasiado en responder.",
  network: "No hemos podido conectar con el asistente. Comprueba tu conexión.",
};

/** El asistente no ha respondido. Su mensaje es el que ve la persona. */
export class AssistantFailure extends Error {}

async function readFailure(response: Response): Promise<string> {
  const body: { error?: unknown } | null = await response.json().catch(() => null);
  return typeof body?.error === "string" ? body.error : FAILURES.unavailable;
}

/** Texto de la respuesta según llega. Lanza `AssistantFailure` si no hay respuesta, si se corta o si deja de llegar. */
export async function* fetchAssistantAnswer(
  request: Pick<AssistantRequest, "question" | "history">,
  signal: AbortSignal,
): AsyncGenerator<string, void, undefined> {
  // Con `setTimeout` y no `AbortSignal.timeout`: se reinicia con cada trozo.
  const silence = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const restartTimer = () => {
    clearTimeout(timer);
    timer = setTimeout(() => silence.abort(), SILENCE_TIMEOUT_MS);
  };
  let reader: ReadableStreamDefaultReader<string> | undefined;

  try {
    restartTimer();
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.any([signal, silence.signal]),
    });
    if (!response.ok || !response.body) throw new AssistantFailure(await readFailure(response));
    reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      restartTimer();
      yield chunk.value;
    }
  } catch (error) {
    if (error instanceof AssistantFailure) throw error;
    throw new AssistantFailure(silence.signal.aborted ? FAILURES.timeout : FAILURES.network);
  } finally {
    clearTimeout(timer);
    await reader?.cancel().catch(() => {}); // si se ha dejado de leer antes del final
  }
}
