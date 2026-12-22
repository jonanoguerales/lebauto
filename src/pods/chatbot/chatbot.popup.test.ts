import { describe, expect, it } from "vitest";
import { chatPopupHeightClass, isBackdropClick } from "./chatbot.popup";

// T-20c · AC-19 (specs/001-lebauto.md): el popup del chat, ahora un <dialog> cargado bajo demanda.
describe("chatbot.popup (AC-19)", () => {
  const dialog = {} as EventTarget;
  const message = {} as EventTarget;

  it("se cierra al pulsar y soltar sobre el fondo", () => {
    expect(isBackdropClick(dialog, dialog, dialog)).toBe(true);
  });

  it("no se cierra al pulsar dentro del chat aunque se suelte en el fondo (seleccionar texto)", () => {
    expect(isBackdropClick(message, dialog, dialog)).toBe(false);
  });

  it("no se cierra con clics dentro del contenido", () => {
    expect(isBackdropClick(message, message, dialog)).toBe(false);
    expect(isBackdropClick(null, message, dialog)).toBe(false);
  });

  it("en móvil ocupa toda la pantalla y en modo compacto el 60 %; en escritorio, igual en ambos", () => {
    expect(chatPopupHeightClass(false)).toBe("h-dvh sm:h-[calc(100dvh-8rem)]");
    expect(chatPopupHeightClass(true)).toBe("h-[60dvh] sm:h-[calc(100dvh-8rem)]");
  });
});
