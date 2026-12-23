import { beforeEach, describe, expect, it, vi } from "vitest";
import { UNCONFIRMED_MESSAGE } from "@/common/helpers/action-failure";
import { LEAD_MESSAGES, LeadNotSentError, leadFailureMessage } from "./chatbot.lead";
import type { ChatButtonOption, ChatStep, UserData } from "./chatbot.vm";

// T-11d · AC-19, AC-20 (specs/001-lebauto.md): lógica pura de los flujos del chatbot (validaciones, filtros,
// siguiente paso). Las acciones de leads se simulan: aquí solo se comprueba cuándo se llaman.
const actions = vi.hoisted(() => ({
  submitSellCarChatLead: vi.fn(),
  submitPhoneValuationLead: vi.fn(),
  submitSupportCallbackLead: vi.fn(),
  submitSupportEmailLead: vi.fn(),
}));

vi.mock("./api/chatbot.actions", () => actions);

const { chatFlow } = await import("./chatbot.flow");
const { findFAQAnswer } = await import("./flows/support.flow");

const step = (id: string): ChatStep => chatFlow[id];
const validate = (id: string, input: string) => step(id).validation!(input, {});
const run = (id: string, input: string, userData: UserData = {}) => step(id).action!(input, userData);
const resolve = <T>(value: T | ((ud: UserData) => T), userData: UserData) =>
  typeof value === "function" ? (value as (ud: UserData) => T)(userData) : value;
const optionTargets = (id: string, userData: UserData = {}) =>
  resolve(step(id).options as ChatButtonOption[], userData).map((o) => o.nextStepId);

beforeEach(() => {
  Object.values(actions).forEach((fn) => fn.mockReset().mockResolvedValue({ success: true }));
});

describe("flujo general (AC-19)", () => {
  it("el inicio ofrece comprar, vender, renting y soporte", () => {
    expect(optionTargets("start")).toEqual(["buyCar_start", "sellCar_askName", "renting_askName", "support_entry"]);
  });

  it("solo quedan rotas las referencias a pasos que ya faltaban antes del refactor (pendiente)", () => {
    const refs = new Set<string>();
    for (const s of Object.values(chatFlow)) {
      if (s.nextStepIdAfterInput) refs.add(s.nextStepIdAfterInput);
      if (typeof s.previousStepId === "string") refs.add(s.previousStepId);
      for (const ud of [{}, { faqAnswer: "x" }]) {
        resolve(s.options ?? [], ud).forEach((o) => refs.add(o.nextStepId));
      }
    }
    expect([...refs].filter((id) => !chatFlow[id]).sort()).toEqual([
      "renting_thankYou",
      "sellCar_thankYou",
      "support_anotherQuestion_or_end",
      "thankYouLeadGeneral",
    ]);
  });
});

describe("flujo comprar coche (AC-19)", () => {
  it("convierte la búsqueda libre en filtros del catálogo", async () => {
    const data = await run("buyCar_askPreferences", "SUV negro diésel hasta 25000 de BMW");
    expect(data).toEqual({
      userSearchQuery: "SUV negro diésel hasta 25000 de BMW",
      parsedFiltersForCatalog: "fuel=Di%C3%A9sel&bodyType=SUV&color=Negro&maxPrice=25000&brand=Bmw",
    });
    expect(resolve(step("buyCar_showFilteredCatalog").navigateTo!, data as UserData)).toBe(
      "/coches-segunda-mano?fuel=Di%C3%A9sel&bodyType=SUV&color=Negro&maxPrice=25000&brand=Bmw"
    );
  });

  it("al refinar conserva los filtros anteriores", async () => {
    const data = await run("buyCar_refineSearch", "rojo", {
      userSearchQuery: "SUV",
      parsedFiltersForCatalog: "bodyType=SUV",
    });
    expect(data.parsedFiltersForCatalog).toBe("bodyType=SUV&color=Rojo");
  });

  it("valida email y teléfono del contacto", () => {
    expect(validate("askEmail_buyCar", "ana@")).toBe("Email inválido.");
    expect(validate("askEmail_buyCar", "ana@example.com")).toBeNull();
    expect(validate("askPhone_buyCar", "12")).toBe("Teléfono inválido.");
    expect(validate("askPhone_buyCar", "+34 600 000 000")).toBeNull();
  });
});

describe("flujo vender coche (AC-19, AC-20)", () => {
  it("valida el año, el email y el teléfono", () => {
    expect(validate("sellCar_askYear", "1979")).toBe("Por favor, introduce un año válido.");
    expect(validate("sellCar_askYear", "2020")).toBeNull();
    expect(validate("sellCar_askContactInfo", "ana@example")).toMatch(/formato de email válido/);
    expect(validate("sellCar_askPhoneContact", "600 00")).toBe("El teléfono debe tener al menos 9 dígitos.");
    expect(validate("sellCar_askPhoneContact", "600 000 000")).toBeNull();
  });

  it("envía el lead una sola vez", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await expect(run("sellCar_finalThankYou", "", { name: "Ana" })).resolves.toEqual({ formSubmitted: true });
    expect(actions.submitSellCarChatLead).toHaveBeenCalledWith({ name: "Ana" });

    await expect(run("sellCar_finalThankYou", "", { formSubmitted: true })).resolves.toEqual({});
    expect(actions.submitSellCarChatLead).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });

  it("la tasación por teléfono usa su propia acción", async () => {
    await run("sellCar_callback_finalThankYou", "", { name: "Ana", phone: "600000000" });
    expect(actions.submitPhoneValuationLead).toHaveBeenCalledTimes(1);
    expect(validate("sellCar_callback_askPhone", "abc")).toBe("Por favor, introduce un teléfono válido.");
  });
});

describe("flujo renting (AC-19)", () => {
  it("guarda el nombre y valida el teléfono", async () => {
    await expect(run("renting_askName", "Ana")).resolves.toEqual({
      name: "Ana",
      initialOption: "Renting",
      formSubmitted: false,
    });
    expect(validate("askPhoneForRenting", "12")).toBe("Teléfono inválido.");
    expect(validate("askPhoneForRenting", "600000000")).toBeNull();
  });
});

describe("flujo recomendación (AC-19)", () => {
  it("traduce el tipo elegido y el presupuesto a filtros del catálogo", async () => {
    await expect(run("recommend_start", "suv_type_reco")).resolves.toEqual({ preferredBodyType: "SUV" });
    await expect(run("recommend_askBudget_electric", "hasta 30.000€")).resolves.toEqual({
      budgetMax: 30000,
      preferredFuel: "Eléctrico",
    });

    const userData: UserData = { preferredBodyType: "SUV", budgetMax: 20000 };
    resolve(step("recommend_generateLink").message, userData);
    expect(resolve(step("recommend_generateLink").navigateTo!, userData)).toBe(
      "/coches-segunda-mano?bodyType=SUV&maxPrice=20000"
    );
  });

  it("«Atrás» vuelve al presupuesto que corresponde", () => {
    const previous = step("recommend_generateLink").previousStepId!;
    expect(resolve(previous, { preferredFuel: "Eléctrico" })).toBe("recommend_askBudget_electric");
    expect(resolve(previous, { preferredBodyType: "SUV" })).toBe("recommend_askBudget");
  });
});

describe("flujo soporte (AC-19, AC-20)", () => {
  it("responde las preguntas frecuentes por palabras clave", () => {
    expect(findFAQAnswer("¿A qué HORA abrís?")).toMatch(/^Nuestro horario/);
    expect(findFAQAnswer("   ")).toBeNull();
    expect(findFAQAnswer("¿Vendéis motos?")).toBeNull();
  });

  it("sin respuesta ofrece email, llamada o volver", () => {
    expect(optionTargets("support_showAnswerOrContactOptions", { faqAnswer: null })).toEqual([
      "support_collectEmail_name",
      "support_collectCallback_name_noFaq",
      "start",
    ]);
  });

  it("el teléfono es opcional en la consulta por email", async () => {
    expect(validate("support_collectEmail_phone", "")).toBeNull();
    expect(validate("support_collectEmail_phone", "123")).toBe("El teléfono debe tener al menos 9 dígitos.");
    await expect(run("support_collectEmail_phone", "  ")).resolves.toEqual({});
  });

  it("cada final envía su lead", async () => {
    await run("support_emailLeadThankYou", "", { name: "Ana" });
    await run("support_callback_finalThankYou", "", { name: "Ana" });
    await run("support_callbackThankYou_noFaq", "", { name: "Ana" });
    expect(actions.submitSupportEmailLead).toHaveBeenCalledTimes(1);
    expect(actions.submitSupportCallbackLead).toHaveBeenCalledTimes(2);
  });
});

// T-22f2: las acciones no lanzan si falla el correo o faltan datos; contestan `success: false`.
describe("lead que el servidor no ha podido enviar (AC-20)", () => {
  const finals = [
    ["sellCar_finalThankYou", actions.submitSellCarChatLead],
    ["sellCar_callback_finalThankYou", actions.submitPhoneValuationLead],
    ["support_callback_finalThankYou", actions.submitSupportCallbackLead],
    ["support_callbackThankYou_noFaq", actions.submitSupportCallbackLead],
    ["support_emailLeadThankYou", actions.submitSupportEmailLead],
  ] as const;

  it.each(finals)("%s no lo da por enviado y se puede reintentar", async (id, action) => {
    action.mockResolvedValueOnce({ success: false, message: "detalle interno" });
    await expect(run(id, "", { name: "Ana" })).rejects.toThrow(LEAD_MESSAGES.failed);
    await expect(run(id, "", { name: "Ana" })).resolves.toEqual({ formSubmitted: true });
  });

  it.each(finals)("%s, si faltan datos, no invita a reintentar", async (id, action) => {
    action.mockResolvedValueOnce({ success: false, incomplete: true });
    await expect(run(id, "", { name: "Ana" })).rejects.toThrow(LEAD_MESSAGES.incomplete);
  });

  it("el aviso distingue el rechazo del servidor de la falta de respuesta", () => {
    expect(leadFailureMessage(new LeadNotSentError(LEAD_MESSAGES.failed))).toBe(LEAD_MESSAGES.failed);
    expect(leadFailureMessage(new TypeError("Failed to fetch"))).toBe(UNCONFIRMED_MESSAGE);
  });
});
