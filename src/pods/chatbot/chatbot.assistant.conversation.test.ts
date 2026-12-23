import { beforeEach, describe, expect, it, vi } from "vitest";

// T-24b · AC-21, AC-38 (specs/001-lebauto.md): conversación con el asistente, con la red sustituida.
const fetchAssistantAnswer = vi.hoisted(() => vi.fn());
vi.mock("./chatbot.assistant.client", () => ({ fetchAssistantAnswer }));
const { askAssistant, assistantHistory, stopAssistant } = await import("./chatbot.assistant.conversation");
const { useChatStore } = await import("./chatbot.store");

const store = () => useChatStore.getState();
const last = () => store().messages.at(-1)!;
const buttons = [{ label: "Contactar por email", nextStepId: "x" }];
const page = new EventTarget();
/** Hace la pregunta como el chat y permite mandar la respuesta trozo a trozo. */
function ask(question = "¿Hay SUV?") {
  let push!: (chunk: string | Error | null) => void;
  let signal!: AbortSignal;
  fetchAssistantAnswer.mockImplementationOnce(async function* (_request: unknown, requestSignal: AbortSignal) {
    signal = requestSignal;
    const queue: (string | Error | null)[] = [];
    let wake = () => {};
    push = (chunk) => void (queue.push(chunk), wake());
    signal.addEventListener("abort", () => push(new Error("cancelada")));
    while (true) {
      if (queue.length === 0) await new Promise<void>((resolve) => (wake = resolve));
      const chunk = queue.shift()!;
      if (chunk === null) return;
      if (chunk instanceof Error) throw chunk;
      yield chunk;
    }
  });
  store().addMessageToStore("user", question);
  const done = askAssistant({ question, buttons, retryHint: "Tu pregunta sigue abajo." });
  return { done, push: async (chunk: string | Error | null) => (push(chunk), await new Promise((r) => setTimeout(r))), isAborted: () => signal.aborted };
}

beforeEach(() => {
  vi.stubGlobal("window", page);
  store().resetChatInStore();
  store().addMessageToStore("bot", "¿Qué quieres saber?");
});

describe("askAssistant (AC-21)", () => {
  it("escribe la respuesta según llega y al acabar ofrece las opciones", async () => {
    const { push, done } = ask();
    expect(last()).toMatchObject({ sender: "bot", text: "", isTyping: true, question: "¿Hay SUV?" });
    await push("Sí, ");
    await push("dos.");
    expect(last()).toMatchObject({ text: "Sí, dos.", isTyping: true });
    expect(last().buttons).toBeUndefined();
    await push(null);
    await done;
    expect(last()).toMatchObject({ text: "Sí, dos.", isTyping: false, buttons, notice: undefined });
    expect(store()).toMatchObject({ assistantRequest: null, draft: "" });
  });

  it("mientras responde no se puede contestar otra cosa", async () => {
    const { push, done } = ask();
    expect(store().beginAnswerInStore()).toBe(false);
    await push("Sí");
    await push(null);
    await done;
    expect(store().beginAnswerInStore()).toBe(true);
  });

  it("si falla antes de empezar, lo dice, devuelve la pregunta al campo y ofrece las opciones", async () => {
    const { push, done } = ask();
    await push(new Error("No está disponible."));
    await done;
    expect(store().messages.map(({ text }) => text)).toEqual(["¿Qué quieres saber?", "No está disponible. Tu pregunta sigue abajo."]);
    expect(last()).toMatchObject({ isFailure: true, buttons });
    expect(store()).toMatchObject({ draft: "¿Hay SUV?", assistantRequest: null });
  });

  it("una respuesta sin texto cuenta como fallo", async () => {
    const { push, done } = ask();
    await push(" \n");
    await push(null);
    await done;
    expect(last()).toMatchObject({ isFailure: true, text: expect.stringContaining("no ha respondido") });
  });

  it("si se corta a mitad, conserva el texto marcado como incompleto y la pregunta para reintentar", async () => {
    const { push, done } = ask();
    await push("Tenemos un");
    await push(new Error("red"));
    await done;
    expect(last()).toMatchObject({ text: "Tenemos un", isTyping: false, buttons, notice: expect.stringContaining("incompleta") });
    expect(store().draft).toBe("¿Hay SUV?");
  });

  it("«Detener» y salir de la página cancelan la petición y conservan lo recibido", async () => {
    for (const stop of [stopAssistant, () => page.dispatchEvent(new Event("pagehide"))]) {
      const { push, done, isAborted } = ask();
      await push("Tenemos un");
      stop();
      await done;
      expect(isAborted()).toBe(true);
      expect(last()).toMatchObject({ text: "Tenemos un", isTyping: false, notice: "Has detenido la respuesta.", buttons });
      expect(store()).toMatchObject({ draft: "", assistantRequest: null });
    }
  });

  it.each([["antes del primer texto", undefined], ["a mitad", "Tenemos"]])("AC-38: «Atrás» y el reinicio la cancelan %s, y lo que llegue después no toca la conversación", async (_when, received) => {
    const discard = { atrás: () => void store().goBackInStore(), reiniciar: () => store().resetChatInStore() };
    for (const [name, run] of Object.entries(discard)) {
      store().pushHistoryInStore({ stepId: "support_askQuestion", userData: {}, messages: store().messages });
      const { push, done, isAborted } = ask();
      if (received) await push(received);
      run();
      expect(store().assistantRequest, name).toBeNull();
      const { messages } = store();
      expect(store().beginAnswerInStore()).toBe(true); // ya se contesta otra pregunta
      await push(" un");
      await done;
      expect(isAborted()).toBe(true);
      expect(store(), name).toMatchObject({ messages, isPending: true, draft: "" });
      store().endAnswerInStore();
    }
  });
});

describe("lo que se manda a la IA (AC-21)", () => {
  it("solo sus preguntas y respuestas: nunca lo contestado en otros flujos ni los fallos", async () => {
    store().addMessageToStore("user", "Ana Pérez");
    store().addMessageToStore("user", "600 000 000");
    store().setUserDataInStore({ name: "Ana Pérez", email: "ana@example.com" });
    const first = ask("¿Hay SUV?");
    await first.push("Sí, dos.");
    await first.push(null);
    const failed = ask("¿Y rojos?");
    await failed.push(new Error("fallo"));
    await failed.done;
    const second = ask("¿Y azules?");
    await second.push(null);
    expect(fetchAssistantAnswer.mock.lastCall?.[0]).toEqual({
      question: "¿Y azules?",
      history: [{ role: "user", content: "¿Hay SUV?" }, { role: "assistant", content: "Sí, dos." }],
    });
  });

  it("como mucho los seis últimos mensajes, recortados a lo que admite el servidor", () => {
    const messages = Array.from({ length: 5 }, (_, i) => ({ id: `${i}`, sender: "bot" as const, question: `p${i}`, text: "a".repeat(4_000) }));
    const history = assistantHistory(messages);
    expect(history.map(({ content }) => content.length)).toEqual([2, 3_000, 2, 3_000, 2, 3_000]);
    expect(history[0].content).toBe("p2");
  });
});
