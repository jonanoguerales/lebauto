import { describe, expect, it } from "vitest";
import { z } from "zod";
import { carContactSchema, carSlugSchema } from "./car-contact.schema";
import { getCarName, toTelHref } from "./car-contact.vm";

// T-22g2 · AC-9, AC-17 (specs/001-lebauto.md): campos del formulario de la ficha y sus mensajes en español.
const valid = { reason: "appointment", name: "Ana López", email: "ana@example.com", phone: "600000000", message: "Quiero verlo el sábado." };

const fieldErrors = (data: Record<string, string>) => {
  const result = carContactSchema.safeParse(data);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};

describe("carContactSchema (AC-9, AC-17)", () => {
  it.each(["information", "appointment", "financing"])("acepta el motivo %s y quita los espacios de los extremos", (reason) => {
    const result = carContactSchema.safeParse({ ...valid, reason, name: "  Ana López ", email: " ana@example.com " });
    expect(result.data).toEqual({ ...valid, reason });
  });

  it("marca cada campo inválido con su mensaje", () => {
    expect(fieldErrors({ reason: "otro", name: " A ", email: "ana@", phone: "60000000", message: "Hola" })).toEqual({
      reason: ["Elige el motivo de tu consulta."],
      name: ["Escribe tu nombre (al menos 2 caracteres)."],
      email: ["Escribe un email válido, por ejemplo nombre@dominio.es."],
      phone: ["Escribe un teléfono de al menos 9 cifras."],
      message: ["Escribe un mensaje de al menos 10 caracteres para que entendamos tu consulta."],
    });
  });

  it("rechaza textos demasiado largos", () => {
    const long = { ...valid, name: "a".repeat(101), email: `${"a".repeat(250)}@example.com`, phone: "6".repeat(21), message: "a".repeat(5001) };
    expect(fieldErrors(long)).toEqual({
      name: ["El nombre es demasiado largo."],
      email: ["El email es demasiado largo."],
      phone: ["El teléfono es demasiado largo."],
      message: ["El mensaje es demasiado largo (máximo 5000 caracteres)."],
    });
  });
});

describe("datos del coche en el formulario (AC-9)", () => {
  it("el slug solo admite la forma de las URL de la ficha", () => {
    expect(carSlugSchema.safeParse("tesla-model-3-con-38500km-2021-1b3715a1").success).toBe(true);
    for (const slug of ["", "__sin-coches__", "../dashboard", "Tesla", "a b", "a".repeat(201), null]) {
      expect(carSlugSchema.safeParse(slug).success).toBe(false);
    }
  });

  it("el nombre del coche no deja huecos si no hay versión", () => {
    expect(getCarName({ brand: "Tesla", model: "Model 3", variant: "Performance" })).toBe("Tesla Model 3 Performance");
    expect(getCarName({ brand: "Tesla", model: "Model 3" })).toBe("Tesla Model 3");
  });

  it("el enlace tel: solo lleva cifras y prefijo; sin teléfono no hay enlace", () => {
    expect(toTelHref("+34 91-234 56 78")).toBe("tel:+34912345678");
    for (const phone of [undefined, "", "  ", "Consultar", "+"]) expect(toTelHref(phone)).toBeUndefined();
  });
});
