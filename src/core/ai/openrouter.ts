import "server-only";
import { z } from "zod";
import { getServerEnv, requireServerEnv } from "@/core/env";
import { abortAfter } from "./abort-after";
import { AiUnavailableError } from "./ai-error";
import { readSseData } from "./sse";

// Chat por OpenRouter (https://openrouter.ai/docs/api_reference/streaming). Con `models`, si el primer modelo falla o
// está saturado, OpenRouter prueba el siguiente dentro de la misma petición; admite tres como mucho.
const CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";
// Elegidos preguntando por un coche que no hay (23-12-2026): nemotron-3.5-lightning se los inventaba. Los gratuitos
// desaparecen sin aviso: si el asistente deja de responder, hay que mirar aquí primero.
const FREE_MODELS = [
  "nvidia/nemotron-3.5-super-vl:free",
  "particle-ai/particle-1:free",
  "google/gemma-4-31b-it:free",
];
const MAX_MODELS = 3;
const FIRST_TEXT_TIMEOUT_MS = 20_000;
const TOTAL_TIMEOUT_MS = 45_000;

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  maxTokens: number;
  /** Se aborta cuando el usuario se va: corta la petición y deja de gastar. */
  signal: AbortSignal;
}

// El código llega a los registros: solo si es un número o un identificador corto, nunca un texto cualquiera.
const errorCodeSchema = z.union([z.number(), z.string().regex(/^[\w.-]{1,40}$/)]).optional().catch(undefined);

const chunkSchema = z.object({
  error: z.object({ code: errorCodeSchema }).nullish(),
  choices: z
    .array(
      z.object({
        delta: z.object({ content: z.string().nullish() }).nullish(),
        finish_reason: z.string().nullish(),
      }),
    )
    .nullish(),
});

function parseChunk(data: string) {
  try {
    return chunkSchema.parse(JSON.parse(data));
  } catch {
    throw new AiUnavailableError("OpenRouter: evento con formato inesperado");
  }
}

/** Modelos en orden de preferencia: el de `OPENROUTER_MODEL`, si lo hay, y los gratuitos de reserva. */
export function getChatModels(preferred = getServerEnv().OPENROUTER_MODEL): string[] {
  return [...new Set([...(preferred ? [preferred] : []), ...FREE_MODELS])].slice(0, MAX_MODELS);
}

/**
 * Respuesta del modelo a medida que llega. Lanza `AiUnavailableError` si no hay respuesta, si se agota el tiempo o si se
 * corta a mitad: el estado HTTP de OpenRouter ya es 200 cuando empieza, y los fallos posteriores llegan como un evento.
 */
export async function* streamChat({ messages, maxTokens, signal }: ChatRequest): AsyncGenerator<string, void, undefined> {
  const total = abortAfter(TOTAL_TIMEOUT_MS, signal);
  const firstText = abortAfter(FIRST_TEXT_TIMEOUT_MS, total.signal);
  let hasText = false;
  let finishReason: string | undefined;

  try {
    const response = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${requireServerEnv("OPENROUTER_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        models: getChatModels(),
        messages,
        max_tokens: maxTokens,
        temperature: 0.2,
        // Sin razonamiento: retrasa el primer texto y gasta el tope de tokens.
        reasoning: { enabled: false },
        stream: true,
      }),
      signal: firstText.signal,
    });
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      throw new AiUnavailableError(`OpenRouter: HTTP ${response.status}`);
    }

    for await (const data of readSseData(response.body)) {
      if (data === "[DONE]") break;
      const { error, choices } = parseChunk(data);
      const choice = choices?.[0];
      if (error || choice?.finish_reason === "error") {
        throw new AiUnavailableError(`OpenRouter: error a mitad (${error?.code ?? "sin código"})`);
      }
      if (choice?.delta?.content) {
        firstText.clearTimer();
        hasText = true;
        yield choice.delta.content;
      }
      finishReason = choice?.finish_reason ?? finishReason;
    }
  } catch (error) {
    if (error instanceof AiUnavailableError) throw error;
    const isTimeout = firstText.signal.aborted && !signal.aborted;
    throw new AiUnavailableError(`OpenRouter: ${isTimeout ? "tiempo agotado" : "petición fallida"}`);
  } finally {
    firstText.clearTimer();
    total.clearTimer();
  }

  if (!hasText || !finishReason) throw new AiUnavailableError("OpenRouter: respuesta vacía o cortada");
  // Cortada por `max_tokens`: que se note que falta el final.
  if (finishReason === "length") yield "…";
}
