import { beforeEach, describe, expect, it, vi } from "vitest";

// T-11b · AC-16, AC-17 (specs/001-lebauto.md): la acción valida en el servidor y envía 2 emails
// (aviso al concesionario + confirmación al usuario). `core/mail` se sustituye solo en su transporte:
// las plantillas son las reales.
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

describe("submitContactForm (AC-16, AC-17)", () => {
  beforeEach(() => {
    mailMock.sendCompanyMail.mockReset().mockResolvedValue(undefined);
    mailMock.sendMail.mockReset().mockResolvedValue(undefined);
  });

  it("con datos válidos envía el aviso al concesionario y la confirmación al usuario", async () => {
    const result = await submitContactForm(valid);

    expect(result).toEqual({
      success: true,
      message: "Gracias por contactarnos. Nos pondremos en contacto contigo lo antes posible.",
    });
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

  it("con datos inválidos devuelve los errores por campo y no envía nada", async () => {
    const result = await submitContactForm({ ...valid, name: "A", email: "ana@" });

    expect(result).toEqual({
      success: false,
      message: "Los datos enviados no son válidos.",
      errors: { name: ["El nombre es obligatorio."], email: ["Email inválido."] },
      submitting: false,
    });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("si falla el envío devuelve el mensaje genérico", async () => {
    mailMock.sendCompanyMail.mockRejectedValue(new Error("SMTP caído"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await submitContactForm(valid);

    expect(result).toEqual({
      success: false,
      message: "Error al enviar el formulario. Intenta más tarde.",
    });
    expect(mailMock.sendMail).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
