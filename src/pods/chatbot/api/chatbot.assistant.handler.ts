import "server-only";
import { AiUnavailableError, streamChat } from "@/core/ai";
import { checkRateLimit, type RateLimit } from "@/core/rate-limit/rate-limit";
import { getClientIp, isSameOrigin } from "@/core/rate-limit/request-origin";
import { buildAssistantMessages } from "../chatbot.assistant.prompt";
import { assistantRequestSchema, type AssistantRequest } from "../chatbot.assistant.schema";
import { getCachedStock, searchCarDocuments } from "./chatbot.assistant.api";

// `/api/chat` (AC-21): la respuesta de la IA en texto plano, según se escribe. El primer texto se espera antes de
// responder para que un fallo tenga su código HTTP; si se corta después, el stream acaba en error.
const RATE_LIMIT: RateLimit = { max: 10, windowMs: 5 * 60_000 };
const MAX_BODY_BYTES = 64_000;
const MAX_ANSWER_TOKENS = 500;

const ERRORS = {
  400: "No hemos podido leer tu pregunta. Escríbela de nuevo, con 500 caracteres como máximo.",
  403: "No se puede usar el asistente desde aquí.",
  429: "Has hecho muchas preguntas seguidas. Espera unos minutos y vuelve a intentarlo.",
  503: "El asistente no está disponible ahora mismo. Puedes escribirnos o pedir que te llamemos.",
};

const fail = (status: keyof typeof ERRORS, headers?: HeadersInit) =>
  Response.json({ error: ERRORS[status] }, { status, headers });

// Solo mensajes nuestros: ni la pregunta ni lo que diga el proveedor llegan a los registros.
const logFailure = (error: unknown) =>
  console.error("Asistente no disponible:", error instanceof AiUnavailableError ? error.message : "error al preparar la respuesta");

async function readRequest(request: Request): Promise<AssistantRequest | null> {
  const isJson = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
  if (!isJson || Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return null;
  const body: unknown = await request.json().catch(() => null);
  return assistantRequestSchema.safeParse(body).data ?? null;
}

async function* answerQuestion(input: AssistantRequest, signal: AbortSignal) {
  const [stock, documents] = await Promise.all([getCachedStock(), searchCarDocuments(input.question, signal)]);
  yield* streamChat({
    messages: buildAssistantMessages(input, stock, documents),
    maxTokens: MAX_ANSWER_TOKENS,
    signal,
  });
}

export async function handleAssistantRequest(request: Request): Promise<Response> {
  if (!isSameOrigin(request.headers)) return fail(403);
  const { allowed, retryAfterSeconds } = await checkRateLimit(`chat:${getClientIp(request.headers)}`, RATE_LIMIT);
  if (!allowed) return fail(429, { "Retry-After": String(retryAfterSeconds) });
  const input = await readRequest(request);
  if (!input) return fail(400);

  // El usuario se va antes del primer texto (`request.signal`) o a mitad de la respuesta (`cancel`).
  const reading = new AbortController();
  const { signal } = reading;
  request.signal.addEventListener("abort", () => reading.abort(), { once: true });
  const answer = answerQuestion(input, signal);
  let first: IteratorResult<string, void>;
  try {
    first = await answer.next();
  } catch (error) {
    if (!signal.aborted) logFailure(error);
    return fail(503);
  }

  const body = new ReadableStream<string>({
    start(controller) {
      if (!first.done) controller.enqueue(first.value);
    },
    async pull(controller) {
      try {
        const { done, value } = await answer.next();
        if (done) controller.close();
        else controller.enqueue(value);
      } catch (error) {
        if (!signal.aborted) logFailure(error);
        controller.error(new Error("Respuesta del asistente interrumpida"));
      }
    },
    cancel: () => reading.abort(),
  });

  return new Response(body.pipeThrough(new TextEncoderStream()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
