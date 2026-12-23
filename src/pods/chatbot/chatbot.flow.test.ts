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
const getStockModels = vi.hoisted(() => vi.fn());
vi.mock("./api/chatbot.catalog.actions", () => ({ getStockModels }));

const { chatFlow } = await import("./chatbot.flow");

const step = (id: string): ChatStep => chatFlow[id];
const validate = (id: string, input: string) => step(id).validation!(input, {});
const run = (id: string, input: string, userData: UserData = {}) => step(id).action!(input, userData);
const resolve = <T>(value: T | ((ud: UserData) => T), userData: UserData) =>
  typeof value === "function" ? (value as (ud: UserData) => T)(userData) : value;
const optionTargets = (id: string, userData: UserData = {}) =>
  resolve(step(id).options as ChatButtonOption[], userData).map((o) => o.nextStepId);

beforeEach(() => {
  getStockModels.mockReset().mockResolvedValue([{ brand: "Tesla", model: "Model 3" }]);
  Object.values(actions).forEach((fn) => fn.mockReset().mockResolvedValue({ success: true }));
});

describe("flujo general (AC-19)", () => {
  it("el inicio ofrece comprar, vender, renting y soporte", () => {
    expect(optionTargets("start")).toEqual(["buyCar_start", "sellCar_askName", "renting_askName", "support_entry"]);
  });

  it("AC-38: todos los pasos existen, se llega a todos y ninguno es un callejón", () => {
    const targets = (s: ChatStep) =>
      [{}, { faqAnswer: "x" }].flatMap((ud) => [
        ...(s.nextStepIdAfterInput ? [resolve(s.nextStepIdAfterInput, ud)] : []),
        ...resolve(s.options ?? [], ud).map((o) => o.nextStepId),
      ]);
    const reached = new Set(["start"]);
    for (const id of reached) {
      expect(chatFlow[id], `no existe el paso «${id}»`).toBeDefined();
      expect(targets(chatFlow[id]), `«${id}» no lleva a ningún sitio`).not.toHaveLength(0);
      targets(chatFlow[id]).forEach((next) => reached.add(next));
    }
    expect(Object.keys(chatFlow).filter((id) => !reached.has(id))).toEqual([]);
  });

  it("AC-38: ningún mensaje, opción ni enlace cambia los datos de la conversación", () => {
    const userData = Object.freeze({ name: "Ana", catalogSearch: Object.freeze({ bodyType: "Berlina" }) });
    for (const s of Object.values(chatFlow)) {
      expect(() => [resolve(s.message, userData), s.options && resolve(s.options, userData), s.navigateTo && resolve(s.navigateTo, userData)]).not.toThrow();
    }
  });
});

describe("flujo comprar coche (AC-19, AC-38)", () => {
  const search = async (id: string, input: string, before: UserData = {}) => {
    const data = { ...before, ...(await run(id, input, before)) };
    const next = step(resolve(step(id).nextStepIdAfterInput!, data));
    return { data, href: resolve(next.navigateTo!, data), message: resolve(next.message, data) };
  };

  it("«Ver eléctricos» y «Ver todo» abren el catálogo", () => {
    expect(step("showElectricCarsCatalog").navigateTo).toBe("/coches-segunda-mano?fuel=El%C3%A9ctrico");
    expect(step("showAllCarsCatalog").navigateTo).toBe("/coches-segunda-mano");
  });

  it("la búsqueda libre abre el catálogo con filtros, y al refinar conserva los anteriores", async () => {
    const first = await search("buyCar_askPreferences", "berlina diésel hasta 25.000 €");
    expect(first.href).toBe("/coches-segunda-mano?bodyType=Berlina&maxPrice=25000&fuel=Di%C3%A9sel");
    const refined = await search("buyCar_refineSearch", "Tesla Model 3", first.data);
    expect(refined.href).toBe("/coches-segunda-mano?model=Model+3&bodyType=Berlina&maxPrice=25000&fuel=Di%C3%A9sel");
    const unknown = await search("buyCar_refineSearch", "bonito", refined.data);
    expect(unknown.href).toBe(refined.href);
    expect(unknown.message).toMatch(/dejo la búsqueda como estaba/);
    expect(first.message).toContain("Berlina, Diésel, hasta 25.000\u00a0€");
    expect(refined.message).toContain("Model 3, Berlina, Diésel, hasta 25.000\u00a0€");
  });

  it("si no reconoce nada lo dice y enseña todo", async () => {
    const { href, message } = await search("buyCar_askPreferences", "algo bonito");
    expect(href).toBe("/coches-segunda-mano");
    expect(message).toMatch(/No he reconocido.*todo el catálogo/);
  });

  it("si no se puede leer el stock, busca con las marcas conocidas", async () => {
    getStockModels.mockRejectedValue(new TypeError("Failed to fetch"));
    expect((await search("buyCar_askPreferences", "Tesla")).href).toBe("/coches-segunda-mano?brand=Tesla");
  });

  it("el modelo eléctrico escrito se busca de verdad en el catálogo", async () => {
    const found = await search("askAboutElectricFeatures", "Tesla Model 3");
    expect(found.href).toBe("/coches-segunda-mano?model=Model+3");
    expect(found.message).not.toMatch(/simulación/);
    const missing = await search("askAboutElectricFeatures", "Zoe");
    expect(missing.href).toBe("/coches-segunda-mano?fuel=El%C3%A9ctrico");
    expect(missing.message).toMatch(/No he reconocido ningún modelo en «Zoe»/);
  });
});

describe("flujo vender coche (AC-19, AC-20)", () => {
  it("valida el año, el email y el teléfono", () => {
    expect(validate("sellCar_askYear", "1979")).toBe("Por favor, introduce un año válido.");
    expect(validate("sellCar_askYear", "2020")).toBeNull();
    expect(validate("sellCar_askContactInfo", "ana@example")).toMatch(/email válido/);
    expect(validate("sellCar_askPhoneContact", "600 00")).toBe("El teléfono debe tener al menos 9 dígitos.");
    expect(validate("sellCar_askPhoneContact", "600 000 000")).toBeNull();
  });

  it("envía el lead una sola vez", async () => {
    await expect(run("sellCar_finalThankYou", "", { name: "Ana" })).resolves.toEqual({ formSubmitted: true });
    expect(actions.submitSellCarChatLead).toHaveBeenCalledWith({ name: "Ana" });

    await expect(run("sellCar_finalThankYou", "", { formSubmitted: true })).resolves.toEqual({});
    expect(actions.submitSellCarChatLead).toHaveBeenCalledTimes(1);
  });

  it("la tasación por teléfono usa su propia acción", async () => {
    await run("sellCar_callback_finalThankYou", "", { name: "Ana", phone: "600000000" });
    expect(actions.submitPhoneValuationLead).toHaveBeenCalledTimes(1);
    expect(validate("sellCar_callback_askPhone", "abc")).toBe("El teléfono debe tener al menos 9 dígitos.");
  });
});

it.each(["612.345.678", "(+34) 612345678", "+34 612-345-678"])("AC-38: acepta el teléfono «%s»", (phone) => {
  expect(validate("askPhoneForRenting", phone)).toBeNull();
});

it.each(["612.345.67", "(+34)", "61234567a9", "1234567890123456"])("AC-38: rechaza el teléfono «%s»", (phone) => {
  expect(validate("askPhoneForRenting", phone)).not.toBeNull();
});

describe("flujo renting (AC-19, AC-38)", () => {
  it("pide nombre y teléfono, envía la petición de llamada y da las gracias", async () => {
    await expect(run("renting_askName", "Ana")).resolves.toEqual({ name: "Ana", formSubmitted: false });
    expect(validate("renting_askName", " ")).toBe("Escribe tu nombre.");
    expect(validate("askPhoneForRenting", "12")).toBe("El teléfono debe tener al menos 9 dígitos.");

    const lead: UserData = { name: "Ana", phone: "600000000" };
    await expect(run("renting_thankYou", "", lead)).resolves.toEqual({ formSubmitted: true });
    expect(actions.submitSupportCallbackLead).toHaveBeenCalledWith({ ...lead, userQuestion: "Renting" });
    expect(resolve(step("renting_thankYou").message, lead)).toBe(
      "¡Gracias, Ana! Un asesor te llamará al 600000000 para hablar de renting. Mientras tanto, puedes ver nuestras ofertas.",
    );
    expect(optionTargets("renting_thankYou")).toEqual(["renting_showOffers", "start", "endChat"]);
    expect(step("renting_showOffers").navigateTo).toBe("/renting");
  });
});

describe("flujo recomendación (AC-19, AC-38)", () => {
  const recommend = async (option: string, budget: string) => {
    const data = await run("recommend_start", option, { catalogSearch: { fuel: "Diésel" } });
    const result = await run("recommend_askBudget", budget, data);
    return resolve(step("recommend_generateLink").navigateTo!, result);
  };

  it("traduce el tipo elegido y el presupuesto a filtros, sin arrastrar los de antes", async () => {
    expect(await recommend("berlina_type_reco", "hasta 30.000€")).toBe("/coches-segunda-mano?bodyType=Berlina&maxPrice=30000");
    expect(await recommend("electric_any_type_reco", "")).toBe("/coches-segunda-mano?fuel=El%C3%A9ctrico");
    expect(await recommend("unsure_type_reco", "20 mil")).toBe("/coches-segunda-mano?maxPrice=20000");
  });
});

describe("flujo soporte (AC-19, AC-20)", () => {
  const contact = ["support_collectEmail_name", "support_collectCallback_name_noFaq", "start"];

  it("AC-21: contestan primero las respuestas frecuentes y, si no hay, el asistente con IA", async () => {
    const next = async (question: string) => {
      const data = await run("support_askQuestion", question);
      expect(data).toMatchObject({ userQuestion: question, formSubmitted: false });
      return resolve(step("support_askQuestion").nextStepIdAfterInput!, data);
    };
    expect(await next("¿Qué garantía tienen?")).toBe("support_showFaqAnswer");
    expect(await next("¿Cuál es el coche más barato?")).toBe("support_assistant");
    expect(getStockModels).toHaveBeenCalledTimes(1); // solo si hay una respuesta que descartar
    getStockModels.mockResolvedValue([{ brand: "Aiways", model: "U5" }]);
    expect(await next("¿Qué garantía tiene el Aiways?")).toBe("support_assistant");
    getStockModels.mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await next("¿Qué garantía tienen?")).toBe("support_showFaqAnswer");
    expect(optionTargets("support_offerContactAfterFaq")).toEqual(["support_assistant", ...contact]);
  });

  it("AC-21: con el asistente se puede seguir preguntando o elegir email, llamada o volver", async () => {
    expect(step("support_assistant")).toMatchObject({ asksAssistant: true, isUserInput: true, nextStepIdAfterInput: "support_assistant" });
    expect(optionTargets("support_assistant")).toEqual(contact);
    // La última pregunta es el motivo de un email o una llamada, aunque antes ya se enviara otra.
    await expect(run("support_assistant", "¿Y en rojo?", { formSubmitted: true })).resolves.toEqual({ userQuestion: "¿Y en rojo?", formSubmitted: false });
  });

  it("AC-21: antes de escribir avisa de que contesta una IA que puede equivocarse y de no dar datos personales", () => {
    expect(step("support_askQuestion").message).toMatch(/inteligencia artificial.*puede equivocarse.*No escribas datos personales/);
  });

  it.each(["support_askQuestion", "support_assistant"])("AC-21: %s no admite preguntas vacías ni de más de 500 caracteres", (id) => {
    expect(validate(id, "  ")).toBe("Escribe tu consulta.");
    expect(validate(id, "a".repeat(501))).toMatch(/como máximo 500/);
    expect(validate(id, ` ${"a".repeat(500)} `)).toBeNull();
  });

  it("el teléfono es opcional en la consulta por email", async () => {
    expect(validate("support_collectEmail_phone", "")).toBeNull();
    expect(validate("support_collectEmail_phone", "123")).toBe("El teléfono debe tener al menos 9 dígitos.");
    await expect(run("support_collectEmail_phone", "  ", { phone: "600000000" })).resolves.toEqual({ phone: undefined });
  });

  it("AC-38: el email de las llamadas se puede omitir y solo se promete confirmación si lo hay", async () => {
    expect(validate("support_callback_askEmail", "")).toBeNull();
    expect(validate("support_callback_askEmail", "ana@")).toMatch(/email válido/);
    await expect(run("support_callback_askEmail", "", { email: "vieja@example.com" })).resolves.toEqual({ email: undefined });
    for (const id of ["support_callback_finalThankYou", "support_callbackThankYou_noFaq"]) {
      expect(resolve(step(id).message, { name: "Ana", phone: "600000000" })).not.toMatch(/confirmación|undefined/);
      expect(resolve(step(id).message, { name: "Ana", email: "ana@example.com" })).toMatch(/confirmación en ana@example.com/);
    }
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
    ["renting_thankYou", actions.submitSupportCallbackLead],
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
