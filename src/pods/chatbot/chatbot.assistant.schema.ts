import { z } from "zod";
import { MAX_HISTORY_MESSAGE_LENGTH, MAX_HISTORY_MESSAGES, MAX_QUESTION_LENGTH } from "./chatbot.assistant.limits";

// Contrato de `/api/chat` (AC-21). El chat usa sus tipos y sus límites.
export const assistantRequestSchema = z.object({
  question: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
  /** Mensajes anteriores, del más antiguo al más reciente, sin la pregunta actual. */
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(MAX_HISTORY_MESSAGE_LENGTH),
      }),
    )
    .max(MAX_HISTORY_MESSAGES)
    .default([]),
  /** Trampa para bots (D-16): campo oculto que una persona deja vacío. */
  website: z.literal("").optional(),
});

export type AssistantRequest = z.infer<typeof assistantRequestSchema>;
