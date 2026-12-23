import { describe, expect, it, vi } from "vitest";
import { chatFieldHints, rejectedFieldMessage } from "./chatbot.field";

// Los flujos importan las Server Actions que envían emails: aquí no se cargan.
vi.mock("./api/chatbot.actions", () => ({}));
const { chatFlow } = await import("./chatbot.flow");

// T-22e2 · AC-19 (specs/001-lebauto.md): cada paso con texto dice qué pide y ayuda a autocompletar.
describe("chatFieldHints (AC-19, D-20)", () => {
  const inputSteps = Object.values(chatFlow).filter((step) => step.isUserInput);

  it.each(inputSteps.map((step) => [step.id, step] as const))("%s tiene un nombre propio, no el genérico", (_id, step) => {
    expect(chatFieldHints(step).label).not.toBe("Tu respuesta");
  });

  it("autocompleta nombre, email y teléfono, y nada más", () => {
    expect(chatFieldHints(chatFlow.sellCar_askName)).toEqual({ label: "Tu nombre", autoComplete: "name" });
    expect(chatFieldHints(chatFlow.sellCar_askContactInfo)).toEqual({ label: "Tu email", autoComplete: "email" });
    expect(chatFieldHints(chatFlow.askPhoneForRenting)).toEqual({ label: "Tu teléfono", autoComplete: "tel" });
    expect(chatFieldHints(chatFlow.support_collectEmail_phone)).toEqual({ label: "Tu teléfono (opcional)", autoComplete: "tel" });
    expect(chatFieldHints(chatFlow.sellCar_askBrand)).toEqual({ label: "Marca de tu coche", autoComplete: "off" });
    expect(chatFieldHints(chatFlow.support_rewriteQuestionForEmail).autoComplete).toBe("off");
  });

  it("un paso nuevo sin etiqueta usa la genérica", () => {
    expect(chatFieldHints({ id: "otro_paso" })).toEqual({ label: "Tu respuesta", autoComplete: "off" });
  });
});

// Chatbot-2: el navegador es más estricto que nuestra validación y su aviso sale en su idioma.
it("AC-19: cada tipo de campo tiene su aviso en español si el navegador rechaza el valor", () => {
  expect(rejectedFieldMessage("email")).toMatch(/email.*nombre@dominio\.es/);
  expect(rejectedFieldMessage("number")).toMatch(/número entero/);
  expect(rejectedFieldMessage(undefined)).toBe("Revisa lo que has escrito.");
});
