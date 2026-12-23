import { describe, expect, it } from "vitest";
import { formatDecimalInput, parseDecimalInput } from "./decimal-input";

// T-22g5 · AC-9, AC-24 y AC-25 (specs/001-lebauto.md): decimales con coma o punto en los formularios del dashboard.
describe("parseDecimalInput (T-22g5 AC-24, AC-25)", () => {
  it("admite coma o punto, espacios alrededor y la coma a medio escribir", () => {
    for (const [text, value] of [["7,4", 7.4], ["7.4", 7.4], [" 22 ", 22], ["699,99", 699.99], ["30900,", 30900], ["-1", -1], ["0", 0]] as const) {
      expect(parseDecimalInput(text, null)).toBe(value);
    }
  });

  it("lo que no es un número, o tiene más de dos decimales, se queda como texto: «1.200» no es 1,2", () => {
    for (const text of ["1.200", "1.200,50", "7,455", "7 kW", "abc", "1e3", "0x10", ",5"]) expect(parseDecimalInput(text, null)).toBe(text);
  });

  it("vacío vale lo que diga cada formulario y lo que no es texto no se toca", () => {
    expect(parseDecimalInput("", 0)).toBe(0);
    expect(parseDecimalInput("   ", undefined)).toBeUndefined();
    expect(parseDecimalInput(7.4, 0)).toBe(7.4);
    expect(parseDecimalInput(null, 0)).toBeNull();
    expect(parseDecimalInput(undefined, 0)).toBeUndefined();
  });

  it("formatDecimalInput escribe con coma y sin puntos de miles, y al leerlo sale el mismo número", () => {
    expect(formatDecimalInput(7.4)).toBe("7,4");
    expect(formatDecimalInput(24900.5)).toBe("24900,5");
    expect(formatDecimalInput(0)).toBe("0");
    expect(formatDecimalInput(undefined)).toBe("");
    expect(parseDecimalInput(formatDecimalInput(24900.5), null)).toBe(24900.5);
  });
});
