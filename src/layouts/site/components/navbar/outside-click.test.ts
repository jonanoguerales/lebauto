import { describe, expect, it } from "vitest";
import { canCloseFromButton, isOutsideClick } from "./outside-click";

// T-20b · AC-30 (specs/001-lebauto.md): el menú móvil no se cierra con el segundo toque de un doble toque al
// abrirlo; una vez abierto, el clic fuera del panel sí lo cierra.
describe("isOutsideClick (AC-30)", () => {
  const dialog = {} as EventTarget;
  const link = {} as EventTarget;

  it("ignora el clic en el fondo mientras el panel está entrando", () => {
    expect(isOutsideClick(dialog, dialog, false)).toBe(false);
  });

  it("con el panel ya abierto, el clic en el fondo cierra", () => {
    expect(isOutsideClick(dialog, dialog, true)).toBe(true);
  });

  it("un clic dentro del panel nunca es «fuera»", () => {
    expect(isOutsideClick(link, dialog, true)).toBe(false);
    expect(isOutsideClick(null, dialog, true)).toBe(false);
  });
});

// T-22c · AC-30 y D-23: la guarda del doble toque solo afecta al puntero; con el teclado «Cerrar menú» cierra
// también mientras el panel entra.
describe("canCloseFromButton (AC-30)", () => {
  it("con el teclado (detail 0) cierra aunque el panel esté entrando", () => {
    expect(canCloseFromButton(0, false)).toBe(true);
  });

  it("con puntero ignora el clic mientras el panel está entrando", () => {
    expect(canCloseFromButton(1, false)).toBe(false);
    expect(canCloseFromButton(2, false)).toBe(false);
  });

  it("con el panel ya abierto, cualquier clic cierra", () => {
    expect(canCloseFromButton(1, true)).toBe(true);
    expect(canCloseFromButton(0, true)).toBe(true);
  });
});
