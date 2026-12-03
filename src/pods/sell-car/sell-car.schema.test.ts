import { describe, expect, it } from "vitest";
import { sellCarSchema } from "./sell-car.schema";

// T-11a · AC-15, AC-17 (specs/001-lebauto.md): campos del formulario de vender tu coche y su validación.
const valid = {
  name: "Ana",
  email: "ana@example.com",
  phone: "600000000",
  brand: "Seat",
  model: "Ibiza",
  year: "2019",
  kilometers: "50000",
  fuel: "Gasolina",
};

describe("sellCarSchema (AC-15, AC-17)", () => {
  it("acepta un formulario completo sin comentarios", () => {
    expect(sellCarSchema.safeParse(valid).success).toBe(true);
  });

  it("acepta comentarios opcionales", () => {
    expect(sellCarSchema.parse({ ...valid, comments: "Libro de revisiones" }).comments).toBe("Libro de revisiones");
  });

  it("aplica los mínimos: nombre ≥ 2, teléfono ≥ 5 y año de 4 cifras", () => {
    const result = sellCarSchema.safeParse({ ...valid, name: "A", phone: "1234", year: "19" });
    const fields = Object.keys(result.error?.flatten().fieldErrors ?? {});
    expect(fields.sort()).toEqual(["name", "phone", "year"]);
  });

  it("rechaza un email inválido", () => {
    const result = sellCarSchema.safeParse({ ...valid, email: "ana@" });
    expect(result.error?.flatten().fieldErrors.email).toHaveLength(1);
  });

  it("marca como obligatorios marca, modelo, kilómetros y combustible", () => {
    const result = sellCarSchema.safeParse({ ...valid, brand: "", model: "", kilometers: "", fuel: "" });
    const fields = Object.keys(result.error?.flatten().fieldErrors ?? {});
    expect(fields.sort()).toEqual(["brand", "fuel", "kilometers", "model"]);
  });

  it("con el formulario vacío marca todos los campos salvo comentarios", () => {
    const result = sellCarSchema.safeParse({});
    const fields = Object.keys(result.error?.flatten().fieldErrors ?? {});
    expect(fields).toHaveLength(8);
    expect(fields).not.toContain("comments");
  });
});
