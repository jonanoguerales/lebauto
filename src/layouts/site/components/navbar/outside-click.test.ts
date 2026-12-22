import { describe, expect, it } from "vitest";
import { isOutsideClick } from "./outside-click";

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
