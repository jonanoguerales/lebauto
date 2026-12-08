import { describe, expect, it } from "vitest";
import { contactFormSchema } from "./contact.schema";

// T-11b · AC-16, AC-17 (specs/001-lebauto.md): campos del formulario de contacto y sus mensajes.
// El primer caso viene del antiguo lib/validations.test.ts (T-01 · AC-8, migración a Zod 4).
const valid = {
  name: "Ana",
  surnames: "López",
  email: "ana@example.com",
  phone: "600000000",
  message: "Quiero información del coche.",
};

describe("contactFormSchema (AC-16, AC-17)", () => {
  it("rechaza un email inválido con el mensaje en español", () => {
    const result = contactFormSchema.safeParse({ ...valid, email: "ana@" });
    expect(result.error?.issues.map((issue) => issue.message)).toContain("Email inválido.");
  });

  it("acepta un formulario completo", () => {
    expect(contactFormSchema.safeParse(valid).success).toBe(true);
  });

  it("aplica los mínimos de cada campo con sus mensajes", () => {
    const result = contactFormSchema.safeParse({
      name: "A",
      surnames: "L",
      email: "ana@example.com",
      phone: "60000000",
      message: "Hola",
    });
    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors).toEqual({
      name: ["El nombre es obligatorio."],
      surnames: ["Los apellidos son obligatorios."],
      phone: ["El teléfono debe tener al menos 9 dígitos."],
      message: [
        "Es necesario un mensaje de al menos 10 caracteres, con lo que nos ayudes a entender mejor tu consulta.",
      ],
    });
  });
});
