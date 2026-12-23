import { beforeEach, describe, expect, it } from "vitest";
import { useChatStore } from "./chatbot.store";

// T-11d · AC-19 (specs/001-lebauto.md): historial y botones de la conversación del chatbot.
const store = () => useChatStore.getState();

beforeEach(() => {
  store().resetChatInStore();
});

describe("chatbot.store (AC-19)", () => {
  it("al llegar un mensaje del bot con botones, quita los botones de los anteriores", () => {
    store().addMessageToStore("bot", "Hola", [{ label: "Comprar", nextStepId: "buyCar_start" }]);
    store().addMessageToStore("user", "Comprar");
    store().addMessageToStore("bot", "¿Qué buscas?", [{ label: "Volver", nextStepId: "start" }]);

    expect(store().messages.map((m) => m.buttons?.map((b) => b.label))).toEqual([undefined, undefined, ["Volver"]]);
  });

  it("AC-38: «Atrás» deja cada pregunta como estaba, con sus opciones y sus datos y sin repetir mensajes", () => {
    const ask = (text: string) => store().addMessageToStore("bot", text, [{ label: text, nextStepId: "x" }]);
    const answer = (text: string, next: string, data = {}) => {
      const { currentStepId: stepId, userData, messages } = store();
      store().addMessageToStore("user", text);
      store().setUserDataInStore(data);
      store().pushHistoryInStore({ stepId, userData, messages });
      store().setCurrentStepIdInStore(next);
      ask(next);
    };
    ask("start");
    const first = store().messages;
    answer("Comprar", "buyCar_start", { name: "Ana" });
    const second = store().messages;
    answer("Tengo una idea", "buyCar_askPreferences", { name: "Eva", phone: "600000000" });

    expect(store().goBackInStore()?.stepId).toBe("buyCar_start");
    expect(store()).toMatchObject({ messages: second, currentStepId: "buyCar_start" });
    expect(store().userData).toEqual({ name: "Ana" });
    expect(store().goBackInStore()?.stepId).toBe("start");
    expect(store()).toMatchObject({ messages: first, currentStepId: "start", history: [] });
    expect(store().userData).toEqual({});
    expect(store().messages[0].buttons).toHaveLength(1);
    expect(store().goBackInStore()).toBeUndefined();
  });

  it("AC-38: tras un fallo de red, «Atrás» vuelve a la pregunta anterior y quita el aviso", () => {
    store().addMessageToStore("bot", "¿Nombre?");
    const before = store().messages;
    store().pushHistoryInStore({ stepId: "start", userData: {}, messages: before });
    store().setCurrentStepIdInStore("renting_askName");
    store().restoreFailedAnswerInStore(before, { text: "x", message: "No enviado" });

    store().goBackInStore();
    expect(store()).toMatchObject({ messages: before, currentStepId: "start", failureMessage: null, draft: "" });
  });

  it("reiniciar vuelve al estado inicial", () => {
    store().setUserDataInStore({ name: "Ana" });
    store().setIsChatInitializedInStore(true);
    store().resetChatInStore();

    expect(store()).toMatchObject({ messages: [], currentStepId: "start", userData: {}, isChatInitialized: false });
  });

  it("T-22f2: si falla el envío, vuelve a la pregunta con sus opciones, guarda lo escrito y conserva los datos", () => {
    store().addMessageToStore("bot", "¿Confirmas?", [{ label: "Sí", nextStepId: "fin" }]);
    store().setUserDataInStore({ name: "Ana" });
    const before = store().messages;
    store().clearButtonsFromBotMessagesInStore();
    store().addMessageToStore("user", "Mi consulta");

    store().restoreFailedAnswerInStore(before, { text: "Mi consulta", message: "No enviado" });

    expect(store()).toMatchObject({ messages: before, draft: "Mi consulta", failureMessage: "No enviado", userData: { name: "Ana" } });
    expect(store().messages[0].buttons).toHaveLength(1);
  });

  it("T-22f2: el aviso de fallo se quita al volver a contestar y al reiniciar", () => {
    store().restoreFailedAnswerInStore([], { text: "x", message: "No enviado" });
    store().beginAnswerInStore();
    expect(store().failureMessage).toBeNull();
    store().restoreFailedAnswerInStore([], { text: "x", message: "No enviado" });
    store().resetChatInStore();
    expect(store().failureMessage).toBeNull();
  });
});

// Chatbot-2: el estado de la respuesta en curso está en el store, así que cerrar y reabrir el chat no lo cambia.
describe("respuesta en curso y borrador (AC-38)", () => {
  it("mientras se espera una respuesta no se puede contestar otra vez ni ir «Atrás»", () => {
    store().addMessageToStore("bot", "¿Teléfono?");
    store().pushHistoryInStore({ stepId: "start", userData: {}, messages: [] });
    expect(store().beginAnswerInStore()).toBe(true);
    const { messages, history } = store();

    expect(store().beginAnswerInStore()).toBe(false);
    expect(store().goBackInStore()).toBeUndefined();
    expect(store()).toMatchObject({ messages, history, isPending: true });

    store().endAnswerInStore();
    expect(store().goBackInStore()?.stepId).toBe("start");
    expect(store().beginAnswerInStore()).toBe(true);
  });

  it("lo escrito se guarda y se vacía al contestar, al ir «Atrás» y al reiniciar", () => {
    const clears = {
      contestar: () => store().beginAnswerInStore(),
      atrás: () => store().goBackInStore(),
      reiniciar: () => store().resetChatInStore(),
    };
    for (const [name, clear] of Object.entries(clears)) {
      store().resetChatInStore();
      store().pushHistoryInStore({ stepId: "start", userData: {}, messages: [] });
      store().setDraftInStore("600 000");
      expect(store().draft).toBe("600 000");
      clear();
      expect(store().draft, name).toBe("");
    }
  });

  it("escribir quita los avisos, y repetir el mismo error cuenta como un aviso nuevo", () => {
    store().setErrorMessageInStore("Escribe un email válido.");
    const first = store().errorCount;
    store().setErrorMessageInStore("Escribe un email válido.");
    expect(store().errorCount).not.toBe(first);

    store().restoreFailedAnswerInStore([], { text: "x", message: "No enviado" });
    store().setDraftInStore("y");
    expect(store()).toMatchObject({ errorMessage: null, failureMessage: null });
  });
});
