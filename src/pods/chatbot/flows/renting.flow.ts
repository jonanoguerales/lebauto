import { submitSupportCallbackLead } from "../api/chatbot.actions";
import { ensureLeadSent } from "../chatbot.lead";
import { CHAT_STAYS } from "../chatbot.text";
import { validName, validPhone } from "../chatbot.validation";
import type { ChatStep } from "../chatbot.vm";

export const rentingFlowSteps: Record<string, ChatStep> = {
  renting_askName: {
    id: "renting_askName",
    message: "Interesado en renting, ¡genial! Para empezar, ¿tu nombre?",
    isUserInput: true,
    inputType: "text",
    inputPlaceholder: "Escribe tu nombre...",
    validation: validName,
    action: async (input) => ({ name: input, formSubmitted: false }),
    nextStepIdAfterInput: "askPhoneForRenting",
  },
  askPhoneForRenting: {
    id: "askPhoneForRenting",
    message: (userData) => `Gracias ${userData.name}. ¿A qué teléfono te llamamos para el renting?`,
    isUserInput: true,
    inputType: "tel",
    inputPlaceholder: "+34 6XX XXX XXX",
    validation: validPhone,
    action: async (input) => ({ phone: input }),
    nextStepIdAfterInput: "renting_thankYou",
  },
  renting_thankYou: {
    id: "renting_thankYou",
    message: (userData) =>
      `¡Gracias, ${userData.name}! Un asesor te llamará al ${userData.phone} para hablar de renting. Mientras tanto, puedes ver nuestras ofertas.`,
    endFlow: true,
    action: async (_input, { name, phone, formSubmitted }) => {
      if (formSubmitted) return {};
      // Sin email: en este flujo no se pide, así que no se manda una confirmación que no se ha anunciado.
      ensureLeadSent(await submitSupportCallbackLead({ name, phone, userQuestion: "Renting" }));
      return { formSubmitted: true };
    },
    options: [
      { label: "Ver ofertas de renting", nextStepId: "renting_showOffers" },
      { label: "Hacer otra consulta", nextStepId: "start" },
      { label: "Finalizar chat", nextStepId: "endChat" },
    ],
  },
  renting_showOffers: {
    id: "renting_showOffers",
    message: `Aquí tienes nuestras ofertas de renting. ${CHAT_STAYS}`,
    navigateTo: "/renting",
    options: [
      { label: "Hacer otra consulta", nextStepId: "start" },
      { label: "Finalizar chat", nextStepId: "endChat" },
    ],
  },
};
