import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONTACT_MESSAGES, emptyContactValues, initialContactState } from "../contact.vm";

// T-11b, T-21a · AC-16, AC-17, AC-18 (specs/001-lebauto.md): la acción de `useActionState` valida en el servidor y
// envía 2 emails (aviso al concesionario + confirmación al usuario). `core/mail` se sustituye solo en su transporte:
// las plantillas son las reales y no se envía nada.
const mailMock = vi.hoisted(() => ({
  sendCompanyMail: vi.fn(),
  sendMail: vi.fn(),
}));

vi.mock("@/core/mail/transporter", () => mailMock);

const { submitContactForm } = await import("./contact.actions");

const valid = {
  name: "Ana",
  surnames: "López",
  email: "ana@example.com",
  phone: "600000000",
  message: "Quiero información del coche.",
};

const toFormData = (data: Record<string, string>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(data)) formData.set(key, value);
  return formData;
};

describe("submitContactForm (AC-16, AC-17, AC-18)", () => {
  beforeEach(() => {
    mailMock.sendCompanyMail.mockReset().mockResolvedValue(undefined);
    mailMock.sendMail.mockReset().mockResolvedValue(undefined);
  });

  it("con datos válidos envía el aviso y la confirmación, y vacía el formulario", async () => {
    const result = await submitContactForm(initialContactState, toFormData(valid));

    expect(result).toEqual({ status: "success", message: CONTACT_MESSAGES.success, values: emptyContactValues });
    expect(mailMock.sendCompanyMail).toHaveBeenCalledTimes(1);
    const companyMail = mailMock.sendCompanyMail.mock.calls[0][0];
    expect(companyMail.subject).toBe("Nueva Solicitud de Contacto - Ana");
    expect(companyMail.html).toContain("<tr><th>Apellidos</th><td>López</td></tr>");
    expect(mailMock.sendMail).toHaveBeenCalledTimes(1);
    expect(mailMock.sendMail.mock.calls[0][0]).toMatchObject({
      to: "ana@example.com",
      subject: "Confirmación de Contacto",
    });
  });

  it("envía los datos sin los espacios de los extremos", async () => {
    await submitContactForm(initialContactState, toFormData({ ...valid, name: "  Ana ", email: " ana@example.com " }));

    expect(mailMock.sendCompanyMail.mock.calls[0][0].subject).toBe("Nueva Solicitud de Contacto - Ana");
    expect(mailMock.sendMail.mock.calls[0][0].to).toBe("ana@example.com");
  });

  it("con datos inválidos devuelve los errores por campo y los valores, y no envía nada", async () => {
    const sent = { ...valid, name: "A", email: "ana@" };
    const result = await submitContactForm(initialContactState, toFormData(sent));

    expect(result).toEqual({
      status: "error",
      fieldErrors: {
        name: ["Escribe tu nombre (al menos 2 caracteres)."],
        email: ["Escribe un email válido, por ejemplo nombre@dominio.es."],
      },
      values: sent,
    });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("un envío vacío marca los cinco campos", async () => {
    const result = await submitContactForm(initialContactState, new FormData());

    expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(["email", "message", "name", "phone", "surnames"]);
    expect(result.values).toEqual(emptyContactValues);
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
  });

  it("si falla el envío devuelve el mensaje genérico, conserva los valores y no registra datos personales", async () => {
    mailMock.sendCompanyMail.mockRejectedValue(new Error("SMTP caído para ana@example.com"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await submitContactForm(initialContactState, toFormData(valid));

    expect(result).toEqual({ status: "error", message: CONTACT_MESSAGES.failure, values: valid });
    expect(mailMock.sendMail).not.toHaveBeenCalled();
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain("ana@example.com");
    consoleError.mockRestore();
  });
});
