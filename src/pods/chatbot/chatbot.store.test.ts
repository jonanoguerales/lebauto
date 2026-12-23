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

  it("«Atrás» saca el último paso del historial sin vaciarlo", () => {
    store().pushHistoryInStore("buyCar_start");
    store().pushHistoryInStore("buyCar_askPreferences");

    expect(store().popHistoryFromStore()).toBe("buyCar_start");
    expect(store().history).toEqual(["start", "buyCar_start"]);
    expect(store().popHistoryFromStore()).toBe("start");
    expect(store().popHistoryFromStore()).toBe("start");
    expect(store().history).toEqual(["start"]);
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

    expect(store()).toMatchObject({ messages: before, failedAnswer: { text: "Mi consulta", message: "No enviado" }, userData: { name: "Ana" } });
    expect(store().messages[0].buttons).toHaveLength(1);
  });

  it("T-22f2: el aviso de fallo se quita al volver a contestar y al reiniciar", () => {
    store().restoreFailedAnswerInStore([], { text: "x", message: "No enviado" });
    store().clearFailedAnswerInStore();
    expect(store().failedAnswer).toBeNull();
    store().restoreFailedAnswerInStore([], { text: "x", message: "No enviado" });
    store().resetChatInStore();
    expect(store().failedAnswer).toBeNull();
  });
});
