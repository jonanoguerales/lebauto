import { describe, expect, it } from "vitest";
import { z } from "zod";
import { contactFormSchema } from "./contact.schema";

// T-11b, T-21a · AC-16, AC-17 (specs/001-lebauto.md): campos del formulario de contacto y sus mensajes en español.
// El primer caso viene del antiguo lib/validations.test.ts (T-01 · AC-8, migración a Zod 4).
const valid = {
  name: "Ana",
  surnames: "López",
  email: "ana@example.com",
  phone: "600000000",
  message: "Quiero información del coche.",
};

const fieldErrors = (data: Record<string, string>) => {
  const result = contactFormSchema.safeParse(data);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};

describe("contactFormSchema (AC-16, AC-17)", () => {
  it("rechaza un email inválido con el mensaje en español", () => {
    expect(fieldErrors({ ...valid, email: "ana@" })).toEqual({
      email: ["Escribe un email válido, por ejemplo nombre@dominio.es."],
    });
  });

  it("acepta un formulario completo y quita los espacios de los extremos", () => {
    const result = contactFormSchema.safeParse({ ...valid, name: "  Ana  ", email: " ana@example.com " });
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ name: "Ana", email: "ana@example.com" });
  });

  it("aplica los mínimos de cada campo con sus mensajes", () => {
    expect(fieldErrors({ name: "A", surnames: "L", email: "ana@example.com", phone: "60000000", message: "Hola" })).toEqual({
      name: ["Escribe tu nombre (al menos 2 caracteres)."],
      surnames: ["Escribe tus apellidos (al menos 2 caracteres)."],
      phone: ["Escribe un teléfono de al menos 9 cifras."],
      message: ["Escribe un mensaje de al menos 10 caracteres para que entendamos tu consulta."],
    });
  });

  it("un campo con solo espacios cuenta como vacío", () => {
    expect(fieldErrors({ ...valid, name: "   " })).toEqual({ name: ["Escribe tu nombre (al menos 2 caracteres)."] });
  });

  it("rechaza textos demasiado largos", () => {
    expect(fieldErrors({ ...valid, message: "a".repeat(5001), phone: "6".repeat(21) })).toEqual({
      phone: ["El teléfono es demasiado largo."],
      message: ["El mensaje es demasiado largo (máximo 5000 caracteres)."],
    });
  });
});
