import { fetchAssistantAnswer } from "./chatbot.assistant.client";
import { MAX_HISTORY_MESSAGE_LENGTH, MAX_HISTORY_MESSAGES } from "./chatbot.assistant.limits";
import type { AssistantRequest } from "./chatbot.assistant.schema";
import { useChatStore } from "./chatbot.store";
import type { ChatButtonOption, ChatMessageInStore } from "./chatbot.vm";

// Conversación con el asistente de IA (AC-21). Vive en el store y no en el componente: cerrar el chat no la corta.

const NOTICES = {
  stopped: "Has detenido la respuesta.",
  cut: "Respuesta incompleta: se ha cortado antes de acabar. Vuelve a enviar tu pregunta para intentarlo otra vez.",
};

/** Lo que recuerda el asistente: solo preguntas que se le hicieron y sus respuestas, nunca lo contestado en otros flujos. */
export function assistantHistory(messages: ChatMessageInStore[]): AssistantRequest["history"] {
  return messages
    .flatMap(({ question, text }) =>
      question && text.trim() ? [{ role: "user" as const, content: question }, { role: "assistant" as const, content: text }] : [],
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map(({ role, content }) => ({ role, content: content.slice(0, MAX_HISTORY_MESSAGE_LENGTH) }));
}

interface AssistantTurn {
  question: string;
  /** Opciones que acompañan a la respuesta, también si falla. */
  buttons?: ChatButtonOption[];
  /** Qué hacer si no hay respuesta. */
  retryHint: string;
}

/**
 * Pide la respuesta y la escribe en la conversación según llega. No lanza. Si no llega nada, la pregunta vuelve al campo, como
 * con cualquier respuesta que no se pudo enviar. Si «Atrás» o el reinicio la han descartado, no vuelve a tocar la conversación.
 */
export async function askAssistant({ question, buttons, retryHint }: AssistantTurn): Promise<void> {
  const { getState, setState } = useChatStore;
  const request = new AbortController();
  const { messages: before } = getState();
  const id = crypto.randomUUID();
  let answer = "";
  setState({ assistantRequest: request, messages: [...before, { id, sender: "bot", text: answer, question, isTyping: true }] });

  const isDiscarded = () => getState().assistantRequest !== request;
  const update = (changes: Partial<ChatMessageInStore>) =>
    setState(({ messages }) => ({ messages: messages.map((message) => (message.id === id ? { ...message, ...changes } : message)) }));
  // Al salir de la página, también si el navegador la guarda para «atrás».
  const stopOnLeave = () => request.abort();
  window.addEventListener("pagehide", stopOnLeave);

  let failure: string | undefined;
  try {
    for await (const chunk of fetchAssistantAnswer({ question, history: assistantHistory(before) }, request.signal)) {
      if (isDiscarded()) return;
      answer += chunk;
      update({ text: answer });
    }
  } catch (error) {
    failure = request.signal.aborted ? NOTICES.stopped : (error as Error).message;
  } finally {
    window.removeEventListener("pagehide", stopOnLeave);
  }
  if (isDiscarded()) return;

  if (answer.trim()) {
    const isCut = failure !== undefined && failure !== NOTICES.stopped;
    update({ isTyping: false, buttons, notice: isCut ? NOTICES.cut : failure });
    setState({ assistantRequest: null, ...(isCut && { draft: question }) });
  } else {
    const text = `${failure ?? "El asistente no ha respondido."} ${retryHint}`;
    setState({
      assistantRequest: null,
      messages: [...before.slice(0, -1), { id, sender: "bot", text, buttons, isFailure: true }],
      draft: question,
    });
  }
}

/** «Detener»: se conserva lo recibido. */
export function stopAssistant(): void {
  useChatStore.getState().assistantRequest?.abort();
}
