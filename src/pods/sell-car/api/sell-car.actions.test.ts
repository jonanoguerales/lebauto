import { beforeEach, describe, expect, it, vi } from "vitest";
import { SELL_CAR_MESSAGES, emptySellCarValues, initialSellCarState } from "../sell-car.vm";

// T-11a, T-21b · AC-15, AC-17, AC-18 (specs/001-lebauto.md): la acción de `useActionState` valida en el servidor y
// envía 2 emails (aviso al concesionario + copia al usuario). `core/mail` se sustituye solo en su transporte: las
// plantillas son las reales y no se envía nada.
const mailMock = vi.hoisted(() => ({
  sendCompanyMail: vi.fn(),
  sendMail: vi.fn(),
}));

vi.mock("@/core/mail/transporter", () => mailMock);

const { submitSellCarForm } = await import("./sell-car.actions");

const toFormData = (data: Record<string, string>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(data)) formData.set(key, value);
  return formData;
};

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

describe("submitSellCarForm (AC-15, AC-17, AC-18)", () => {
  beforeEach(() => {
    mailMock.sendCompanyMail.mockReset().mockResolvedValue(undefined);
    mailMock.sendMail.mockReset().mockResolvedValue(undefined);
  });

  it("con datos válidos envía el aviso y la copia, y vacía el formulario", async () => {
    const result = await submitSellCarForm(initialSellCarState, toFormData(valid));

    expect(result).toEqual({ status: "success", message: SELL_CAR_MESSAGES.success, values: emptySellCarValues });
    expect(mailMock.sendCompanyMail).toHaveBeenCalledTimes(1);
    expect(mailMock.sendCompanyMail.mock.calls[0][0].subject).toBe("Solicitud de tasación (Formulario Web) - Ana");
    expect(mailMock.sendMail).toHaveBeenCalledTimes(1);
    expect(mailMock.sendMail.mock.calls[0][0]).toMatchObject({
      to: "ana@example.com",
      subject: "Copia de tu solicitud de tasación",
    });
  });

  it("envía los datos sin espacios en los extremos y los kilómetros sin separadores", async () => {
    await submitSellCarForm(initialSellCarState, toFormData({ ...valid, name: " Ana ", kilometers: "120.000" }));

    const companyMail = mailMock.sendCompanyMail.mock.calls[0][0];
    expect(companyMail.subject).toBe("Solicitud de tasación (Formulario Web) - Ana");
    expect(companyMail.html).toContain("120000");
  });

  it("con datos inválidos devuelve los errores por campo y los valores, y no envía nada", async () => {
    const sent = { ...valid, name: "A", email: "ana@", fuel: "Carbón" };
    const result = await submitSellCarForm(initialSellCarState, toFormData(sent));

    expect(result).toEqual({
      status: "error",
      fieldErrors: {
        name: ["El nombre debe tener al menos 2 caracteres."],
        email: ["El email no es válido. Debe tener un formato como nombre@dominio.es."],
        fuel: ["El tipo de combustible no es válido."],
      },
      values: sent,
    });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("un envío vacío marca todos los campos salvo los comentarios", async () => {
    const result = await submitSellCarForm(initialSellCarState, new FormData());

    expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(
      ["brand", "email", "fuel", "kilometers", "model", "name", "phone", "year"],
    );
    expect(result.values).toEqual(emptySellCarValues);
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("si falla el envío devuelve el mensaje genérico, conserva los valores y no registra datos personales", async () => {
    mailMock.sendCompanyMail.mockRejectedValue(new Error("SMTP caído para ana@example.com"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await submitSellCarForm(initialSellCarState, toFormData(valid));

    expect(result).toEqual({ status: "error", message: SELL_CAR_MESSAGES.failure, values: valid });
    expect(mailMock.sendMail).not.toHaveBeenCalled();
    expect(JSON.stringify(consoleError.mock.calls)).not.toContain("ana@example.com");
    consoleError.mockRestore();
  });
});
