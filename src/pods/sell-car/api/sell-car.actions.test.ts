import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SellCarFormState } from "../sell-car.schema";

// T-11a · AC-15, AC-17 (specs/001-lebauto.md): la acción valida en el servidor y envía 2 emails
// (concesionario + copia al usuario). `core/mail` se sustituye solo en su transporte: las plantillas son las reales.
const mailMock = vi.hoisted(() => ({
  sendCompanyMail: vi.fn(),
  sendMail: vi.fn(),
}));

vi.mock("@/core/mail/transporter", () => mailMock);

const { submitSellCarForm } = await import("./sell-car.actions");

const initialState: SellCarFormState = { success: null, message: "", errors: {}, submitting: false };

function formDataOf(values: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.append(key, value);
  return formData;
}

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

describe("submitSellCarForm (AC-15, AC-17)", () => {
  beforeEach(() => {
    mailMock.sendCompanyMail.mockReset().mockResolvedValue(undefined);
    mailMock.sendMail.mockReset().mockResolvedValue(undefined);
  });

  it("con datos válidos envía el aviso al concesionario y la copia al usuario", async () => {
    const state = await submitSellCarForm(initialState, formDataOf(valid));

    expect(state).toEqual({
      success: true,
      message: "Solicitud enviada correctamente. Revisa tu correo para confirmar.",
      errors: {},
      submitting: false,
    });
    expect(mailMock.sendCompanyMail).toHaveBeenCalledTimes(1);
    expect(mailMock.sendCompanyMail.mock.calls[0][0].subject).toBe("Solicitud de tasación (Formulario Web) - Ana");
    expect(mailMock.sendMail).toHaveBeenCalledTimes(1);
    expect(mailMock.sendMail.mock.calls[0][0]).toMatchObject({
      to: "ana@example.com",
      subject: "Copia de tu solicitud de tasación",
    });
  });

  it("con datos inválidos devuelve los errores por campo y no envía nada", async () => {
    const state = await submitSellCarForm(initialState, formDataOf({ ...valid, name: "A", email: "ana@" }));

    expect(state.success).toBe(false);
    expect(state.message).toBe("Por favor, revisa los campos del formulario.");
    expect(Object.keys(state.errors).sort()).toEqual(["email", "name"]);
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("si falla el envío devuelve el mensaje genérico", async () => {
    mailMock.sendCompanyMail.mockRejectedValue(new Error("SMTP caído"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const state = await submitSellCarForm(initialState, formDataOf(valid));

    expect(state).toEqual({
      success: false,
      message: "Error al enviar el formulario. Intenta más tarde.",
      errors: {},
      submitting: false,
    });
    expect(mailMock.sendMail).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
