import type { ChatStep } from "./chatbot.vm";

export interface ChatFieldHints {
  /** Nombre accesible del campo: qué se pide en este paso (la pregunta completa está en el mensaje). */
  label: string;
  autoComplete: "name" | "email" | "tel" | "off";
}

const LABELS: Record<string, string> = {
  sellCar_askBrand: "Marca de tu coche",
  sellCar_askModel: "Modelo de tu coche",
  sellCar_askYear: "Año de tu coche",
  sellCar_askKilometers: "Kilómetros de tu coche",
  sellCar_askComments: "Comentarios sobre tu coche (opcional)",
  sellCar_callback_askBrand: "Marca de tu coche",
  sellCar_callback_askModel: "Modelo de tu coche",
  support_callback_askEmail: "Tu email (opcional)",
  support_callback_askReason: "Resumen de tu consulta",
  support_askQuestion: "Tu pregunta",
  support_assistant: "Otra pregunta para el asistente",
  support_collectEmail_phone: "Tu teléfono (opcional)",
  support_rewriteQuestionForEmail: "Tu consulta",
  support_rewriteQuestionForCallback: "Motivo de la llamada",
  buyCar_askPreferences: "Características del coche que buscas",
  buyCar_refineSearch: "Cambios en tu búsqueda",
  recommend_askBudget: "Presupuesto aproximado (opcional)",
  recommend_askUsage: "Para qué usarás el coche",
  askAboutElectricFeatures: "Modelo que te interesa",
};

/** Nombre y autocompletado del campo de cada paso. Un paso nuevo sin etiqueta propia usa la genérica. */
export function chatFieldHints(step: Pick<ChatStep, "id" | "inputType">): ChatFieldHints {
  const label = LABELS[step.id];
  if (step.inputType === "email") return { label: label ?? "Tu email", autoComplete: "email" };
  if (step.inputType === "tel") return { label: label ?? "Tu teléfono", autoComplete: "tel" };
  if (!label && /name/i.test(step.id)) return { label: "Tu nombre", autoComplete: "name" };
  return { label: label ?? "Tu respuesta", autoComplete: "off" };
}

/** Aviso si el navegador rechaza un valor que nuestra validación admite (p. ej. un email con tildes): el suyo sale en su idioma. */
export function rejectedFieldMessage(inputType: ChatStep["inputType"]): string {
  if (inputType === "email") return "Revisa el email: escríbelo sin tildes ni espacios, por ejemplo nombre@dominio.es.";
  if (inputType === "number") return "Escribe un número entero, sin decimales.";
  return "Revisa lo que has escrito.";
}
