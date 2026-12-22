import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { sellCarSchema } from "./sell-car.schema";
import { FUEL_TYPES } from "./sell-car.vm";

// T-11a, T-21b · AC-15, AC-17 (specs/001-lebauto.md): campos del formulario de vender tu coche y su validación,
// con los mensajes en español que se ven junto a cada campo.
const valid = {
  name: "Ana",
  email: "ana@example.com",
  phone: "600000000",
  brand: "Seat",
  model: "Ibiza",
  year: "2019",
  kilometers: "50000",
  fuel: "Gasolina",
  comments: "",
};

const errorsOf = (data: Record<string, string>) => {
  const result = sellCarSchema.safeParse(data);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};

describe("sellCarSchema (AC-15, AC-17)", () => {
  afterEach(() => vi.useRealTimers());

  it("acepta un formulario completo sin comentarios y recorta los espacios", () => {
    expect(sellCarSchema.parse({ ...valid, name: "  Ana  ", comments: " Libro de revisiones " })).toMatchObject({
      name: "Ana",
      comments: "Libro de revisiones",
    });
  });

  it("aplica los mínimos de la spec: nombre ≥ 2 y teléfono ≥ 5", () => {
    expect(errorsOf({ ...valid, name: "A", phone: "1234" })).toEqual({
      name: ["El nombre debe tener al menos 2 caracteres."],
      phone: ["El teléfono debe tener al menos 5 cifras."],
    });
    expect(errorsOf({ ...valid, phone: "12345" })).toEqual({});
  });

  it("un campo vacío o solo con espacios da primero el mensaje de obligatorio", () => {
    const errors = errorsOf({ ...valid, name: "   ", email: "", brand: "", model: "", year: "", kilometers: "", fuel: "" });
    expect(Object.fromEntries(Object.entries(errors).map(([field, messages]) => [field, messages?.[0]]))).toEqual({
      name: "El nombre es obligatorio.",
      email: "El email es obligatorio.",
      brand: "La marca es obligatoria.",
      model: "El modelo es obligatorio.",
      year: "El año es obligatorio.",
      kilometers: "Los kilómetros son obligatorios.",
      fuel: "El tipo de combustible es obligatorio.",
    });
  });

  it("rechaza un email inválido", () => {
    expect(errorsOf({ ...valid, email: "ana@" }).email).toEqual([
      "El email no es válido. Debe tener un formato como nombre@dominio.es.",
    ]);
  });

  it("el año tiene 4 cifras y está entre 1950 y el año actual + 1", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-06-01T12:00:00Z"));

    expect(errorsOf({ ...valid, year: "19" }).year?.[0]).toBe("El año debe tener 4 cifras, por ejemplo 2018.");
    expect(errorsOf({ ...valid, year: "1949" }).year).toEqual(["El año debe estar entre 1950 y 2027."]);
    expect(errorsOf({ ...valid, year: "2028" }).year).toEqual(["El año debe estar entre 1950 y 2027."]);
    expect(errorsOf({ ...valid, year: "1950" })).toEqual({});
    expect(errorsOf({ ...valid, year: "2027" })).toEqual({});
  });

  it("los kilómetros son un entero ≥ 0 y admiten puntos y espacios como separador de miles", () => {
    expect(sellCarSchema.parse({ ...valid, kilometers: "120.000" }).kilometers).toBe("120000");
    expect(sellCarSchema.parse({ ...valid, kilometers: "0" }).kilometers).toBe("0");
    for (const kilometers of ["-5", "12,5", "1e5", "muchos"]) {
      expect(errorsOf({ ...valid, kilometers }).kilometers).toEqual([
        "Los kilómetros deben ser un número entero sin decimales, por ejemplo 120000.",
      ]);
    }
  });

  it("el combustible es una de las opciones del desplegable", () => {
    for (const fuel of FUEL_TYPES) expect(errorsOf({ ...valid, fuel })).toEqual({});
    expect(errorsOf({ ...valid, fuel: "Carbón" }).fuel).toEqual(["El tipo de combustible no es válido."]);
  });

  it("aplica los máximos", () => {
    const errors = errorsOf({ ...valid, name: "a".repeat(101), brand: "a".repeat(51), comments: "a".repeat(2001) });
    expect(Object.keys(errors).sort()).toEqual(["brand", "comments", "name"]);
  });
});
