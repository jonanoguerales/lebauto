import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { UserData } from "../chatbot.vm";

// T-11d · AC-20 (specs/001-lebauto.md): los leads del chatbot llegan por email igual que los formularios.
// `core/mail` se sustituye solo en su transporte: las plantillas son las reales y no se envía nada.
const mailMock = vi.hoisted(() => ({
  sendCompanyMail: vi.fn(),
  sendMail: vi.fn(),
}));

vi.mock("@/core/mail/transporter", () => mailMock);

const {
  submitSellCarChatLead,
  submitPhoneValuationLead,
  submitSupportCallbackLead,
  submitSupportEmailLead,
} = await import("./chatbot.actions");

const lead: UserData = {
  name: "Ana",
  email: "ana@example.com",
  phone: "600000000",
  brand: "Seat",
  model: "Ibiza",
  year: "2019",
  kilometers: "50000",
  fuel: "Gasolina",
  userQuestion: "¿Tenéis garantía?",
};

const companySubjects = () => mailMock.sendCompanyMail.mock.calls.map(([mail]) => mail.subject);
const clientMails = () => mailMock.sendMail.mock.calls.map(([mail]) => ({ to: mail.to, subject: mail.subject }));

beforeEach(() => {
  mailMock.sendCompanyMail.mockReset().mockResolvedValue(undefined);
  mailMock.sendMail.mockReset().mockResolvedValue(undefined);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

const smtpDown = () => mailMock.sendCompanyMail.mockRejectedValue(new Error("SMTP caído"));

describe("submitSellCarChatLead (AC-20)", () => {
  it("con el lead completo envía la tasación al concesionario y la copia al usuario", async () => {
    await expect(submitSellCarChatLead(lead)).resolves.toEqual({
      success: true,
      message: "Email de tasación desde chat enviado.",
    });
    expect(companySubjects()).toEqual(["Solicitud de tasación (Chatbot) - Ana"]);
    expect(clientMails()).toEqual([{ to: "ana@example.com", subject: "Copia de tu solicitud de tasación" }]);
    expect(mailMock.sendCompanyMail.mock.calls[0][0].html).toContain("Sin comentarios adicionales.");
  });

  it("si faltan datos no envía nada", async () => {
    await expect(submitSellCarChatLead({ ...lead, fuel: undefined })).resolves.toEqual({
      success: false,
      incomplete: true,
      message: "Faltan datos del lead.",
    });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("si falla el SMTP devuelve el mensaje genérico", async () => {
    smtpDown();
    await expect(submitSellCarChatLead(lead)).resolves.toEqual({
      success: false,
      message: "Error al enviar el email.",
    });
  });
});

describe("submitPhoneValuationLead (AC-20)", () => {
  it("con el lead completo avisa al concesionario de la llamada", async () => {
    await expect(submitPhoneValuationLead(lead)).resolves.toEqual({
      success: true,
      message: "Notificación de llamada para tasación enviada.",
    });
    expect(companySubjects()).toEqual(["Solicitud de LLAMADA para tasación - Ana"]);
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("si faltan datos no envía nada", async () => {
    await expect(submitPhoneValuationLead({ ...lead, phone: "" })).resolves.toEqual({
      success: false,
      incomplete: true,
      message: "Faltan datos del lead.",
    });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
  });

  it("si falla el SMTP devuelve el mensaje genérico", async () => {
    smtpDown();
    await expect(submitPhoneValuationLead(lead)).resolves.toEqual({
      success: false,
      message: "Error al enviar el email de notificación.",
    });
  });
});

describe("submitSupportCallbackLead (AC-20)", () => {
  it("con el lead completo avisa al concesionario y confirma al usuario", async () => {
    await expect(submitSupportCallbackLead(lead)).resolves.toEqual({ success: true });
    expect(companySubjects()).toEqual(["Soporte: Solicitud de LLAMADA de Ana"]);
    expect(clientMails()).toEqual([
      { to: "ana@example.com", subject: "Hemos recibido tu solicitud de llamada - Lebauto" },
    ]);
  });

  it.each([undefined, ""])("AC-38: sin email (%s) avisa al concesionario y no manda confirmación", async (email) => {
    await expect(submitSupportCallbackLead({ ...lead, email })).resolves.toEqual({ success: true });
    expect(mailMock.sendCompanyMail.mock.calls[0][0].html).toContain("<strong>Email:</strong> No proporcionado");
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("AC-38: rechaza un email que no es válido", async () => {
    await expect(submitSupportCallbackLead({ ...lead, email: "a@b.com, c@d.com" })).resolves.toMatchObject({ incomplete: true });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
  });

  it("si faltan datos no envía nada", async () => {
    await expect(submitSupportCallbackLead({ ...lead, userQuestion: undefined })).resolves.toEqual({
      success: false,
      incomplete: true,
      message: "Faltan datos para procesar la solicitud.",
    });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("si falla el SMTP devuelve el mensaje genérico", async () => {
    smtpDown();
    await expect(submitSupportCallbackLead(lead)).resolves.toEqual({
      success: false,
      message: "No se pudo enviar la notificación.",
    });
  });
});

describe("submitSupportEmailLead (AC-20)", () => {
  it("con el lead completo (teléfono opcional) avisa al concesionario y confirma al usuario", async () => {
    await expect(submitSupportEmailLead({ ...lead, phone: undefined })).resolves.toEqual({ success: true });
    expect(companySubjects()).toEqual(["Soporte: Nueva consulta de Ana"]);
    expect(clientMails()).toEqual([{ to: "ana@example.com", subject: "Hemos recibido tu consulta - Lebauto" }]);
  });

  it("si faltan datos no envía nada", async () => {
    await expect(submitSupportEmailLead({ ...lead, email: undefined })).resolves.toEqual({
      success: false,
      incomplete: true,
      message: "Faltan datos para procesar la solicitud.",
    });
    expect(mailMock.sendCompanyMail).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it("si falla el SMTP devuelve el mensaje genérico", async () => {
    smtpDown();
    await expect(submitSupportEmailLead(lead)).resolves.toEqual({
      success: false,
      message: "No se pudo enviar la notificación.",
    });
  });
});
