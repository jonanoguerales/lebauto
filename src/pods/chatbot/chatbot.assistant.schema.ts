import { z } from "zod";

// Contrato de `/api/chat` (AC-21), compartido por el servidor y el chat. Los límites acotan lo que se manda al modelo.
export const MAX_QUESTION_LENGTH = 500;
export const MAX_HISTORY_MESSAGES = 6;
const MAX_HISTORY_MESSAGE_LENGTH = 3000;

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
