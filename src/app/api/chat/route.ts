import { handleAssistantRequest } from "@/pods/chatbot";

/** Segundos: por encima del tiempo límite de la IA (core/ai/openrouter.ts), para que el corte lo ponga la app. */
export const maxDuration = 60;

export const POST = handleAssistantRequest;
