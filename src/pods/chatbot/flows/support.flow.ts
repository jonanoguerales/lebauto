import {
  submitSupportCallbackLead,
  submitSupportEmailLead,
} from "../api/chatbot.actions";
import { ensureLeadSent } from "../chatbot.lead";
import { readFAQAnswer } from "../chatbot.lookup";
import { optional, required, validEmail, validName, validPhone, validQuestion } from "../chatbot.validation";
import type { ChatStep, ChatButtonOption, UserData } from "../chatbot.vm";

const CONTACT_OPTIONS: ChatButtonOption[] = [
  { label: 'Contactar por email', nextStepId: 'support_collectEmail_name' },
  { label: 'Solicitar una llamada', nextStepId: 'support_collectCallback_name_noFaq' },
  { label: 'Volver al inicio', nextStepId: 'start' },
];

/** Solo se promete la confirmación por email si se va a mandar. */
const confirmationNote = ({ email }: UserData) => (email ? ` También recibirás una confirmación en ${email}.` : "");

export const supportFlowSteps: Record<string, ChatStep> = {
  support_entry: { 
    id: 'support_entry', 
    message: 'Entendido, necesitas soporte. ¿Cómo prefieres que te ayudemos?', 
    action: async () => ({ formSubmitted: false }), 
    options: [ 
      { label: 'Quiero que me llaméis', nextStepId: 'support_callback_askName', value: 'callback_support' }, 
      { label: 'Tengo una pregunta', nextStepId: 'support_askQuestion', value: 'ask_support_question' }, 
      { label: 'Volver al inicio', nextStepId: 'start', value: 'back_to_start_from_support' }, 
    ], 
  },
  
  // --- FLUJO "Quiero que me llaméis" ---
  support_callback_askName: { 
    id: 'support_callback_askName', 
    message: 'De acuerdo. Para poder llamarte, ¿me indicas tu nombre?', 
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Escribe tu nombre...', 
    validation: validName,
    action: async (input) => ({ name: input }),
    nextStepIdAfterInput: 'support_callback_askPhone', 
  },
  support_callback_askPhone: { 
    id: 'support_callback_askPhone', 
    message: (userData) => `Gracias ${userData.name || ''}. ¿A qué número de teléfono podemos contactarte?`, 
    isUserInput: true, inputType: 'tel', inputPlaceholder: '+34 6XX XXX XXX', 
    validation: validPhone,
    action: async (input) => ({ phone: input }), 
    nextStepIdAfterInput: 'support_callback_askEmail',
  },
  support_callback_askEmail: {
    id: 'support_callback_askEmail',
    message: '¿Quieres dejarnos tu email para enviarte una confirmación? (Opcional)',
    isUserInput: true, inputType: 'email', inputPlaceholder: 'Pulsa enviar para omitir...',
    validation: optional(validEmail),
    action: async (input) => ({ email: input.trim() || undefined }),
    nextStepIdAfterInput: 'support_callback_askReason',
  },
  support_callback_askReason: {
    id: 'support_callback_askReason',
    message: 'Perfecto. Para dar la información completa al asesor, ¿podrías resumir brevemente tu consulta?',
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Ej: Duda sobre la garantía...',
    validation: required("Escribe tu consulta."),
    action: async (input) => ({ userQuestion: input }),
    nextStepIdAfterInput: 'support_callback_finalThankYou',
  },
  support_callback_finalThankYou: { 
    id: 'support_callback_finalThankYou', 
    message: (userData) => `¡Entendido ${userData.name || ''}! Hemos registrado tu solicitud. Un miembro de nuestro equipo te llamará al ${userData.phone} sobre tu consulta lo antes posible.${confirmationNote(userData)}`,
    endFlow: true, 
    action: async (input, userData) => {
        if (userData.formSubmitted) return {};
        ensureLeadSent(await submitSupportCallbackLead(userData));
        return { formSubmitted: true };
    },
    options: [{ label: 'Hacer otra consulta', nextStepId: 'start' }, { label: 'Finalizar chat', nextStepId: 'endChat' }], 
  },

  // --- FLUJO: "Tengo una pregunta" ---
  support_askQuestion: { 
    id: 'support_askQuestion', 
    message: 'Claro, escribe tu pregunta. Si no está entre las frecuentes, te responde un asistente con **inteligencia artificial**, que puede equivocarse. No escribas datos personales.',
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Escribe tu duda aquí...',
    validation: validQuestion,
    action: async (input) => ({ faqAnswer: await readFAQAnswer(input), userQuestion: input, formSubmitted: false }), 
    nextStepIdAfterInput: ({ faqAnswer }) => (faqAnswer ? 'support_showFaqAnswer' : 'support_assistant'),
  },
  
  support_showFaqAnswer: {
    id: 'support_showFaqAnswer',
    message: ({ userQuestion, faqAnswer }) => `Sobre tu pregunta "${userQuestion || ''}":\n\n${faqAnswer || ''}\n\n¿Te ha sido útil?`,
    options: [
      { label: 'Sí, ¡gracias!', nextStepId: 'support_anotherQuestion_or_end' },
      { label: 'No, necesito más ayuda', nextStepId: 'support_offerContactAfterFaq' },
    ],
  },

  // Se queda en este paso mientras se siga preguntando. Las preguntas siguientes van todas a la IA: dependen de lo hablado con ella.
  support_assistant: {
    id: 'support_assistant',
    asksAssistant: true,
    message: 'Tu pregunta sigue escrita abajo, por si quieres volver a enviarla.',
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Escribe otra pregunta...',
    validation: validQuestion,
    action: async (input) => ({ userQuestion: input, formSubmitted: false }),
    nextStepIdAfterInput: 'support_assistant',
    options: CONTACT_OPTIONS,
  },

  support_anotherQuestion_or_end: {
    id: "support_anotherQuestion_or_end",
    message: "¡Me alegro! ¿Te puedo ayudar en algo más?",
    options: [
      { label: "Tengo otra pregunta", nextStepId: "support_askQuestion" },
      { label: "Volver al inicio", nextStepId: "start" },
      { label: "Finalizar chat", nextStepId: "endChat" },
    ],
  },

  support_offerContactAfterFaq: {
    id: "support_offerContactAfterFaq",
    message:
      "Entendido. ¿Cómo prefieres que te ayudemos con tu consulta original?",
    options: [{ label: 'Preguntar al asistente con IA', nextStepId: 'support_assistant' }, ...CONTACT_OPTIONS],
  },

  // --- Sub-flujo: Recolectar datos para Email (si no hubo respuesta a FAQ) ---
  support_collectEmail_name: { 
    id: 'support_collectEmail_name', 
    message: 'Claro. Para que un asesor te escriba, ¿cuál es tu nombre y apellidos?', 
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Nombre y Apellidos', 
    validation: validName,
    action: async (input) => ({ name: input }), 
    nextStepIdAfterInput: 'support_collectEmail_email', 
  },
  support_collectEmail_email: { 
    id: 'support_collectEmail_email', 
    message: (userData) => `Gracias ${userData.name || ''}. Ahora, ¿tu email?`, 
    isUserInput: true, inputType: 'email', inputPlaceholder: 'tu@email.com', 
    validation: validEmail,
    action: async (input) => ({ email: input }), 
    nextStepIdAfterInput: 'support_collectEmail_phone', 
  },
  support_collectEmail_phone: { 
    id: 'support_collectEmail_phone', 
    message: `Perfecto. Si quieres, déjanos también un teléfono (Opcional).`, 
    isUserInput: true, inputType: 'tel', inputPlaceholder: 'Pulsa enviar para omitir...', 
    validation: optional(validPhone),
    action: async (input) => ({ phone: input.trim() || undefined }),
    nextStepIdAfterInput: 'support_confirmEmailQuestion',
  },
  
  support_collectCallback_phone_noFaq: { 
    id: 'support_collectCallback_phone_noFaq', 
    message: (userData) => `Gracias ${userData.name || ''}. ¿A qué teléfono te llamamos sobre tu consulta?`, 
    isUserInput: true, inputType: 'tel', inputPlaceholder: '+34 ...', 
    validation: validPhone,
    action: async (input) => ({ phone: input }), 
    nextStepIdAfterInput: 'support_confirmCallbackQuestion', 
  },
  support_confirmEmailQuestion: {
    id: 'support_confirmEmailQuestion',
    message: (userData) => `Vamos a enviar la siguiente consulta a nuestro equipo:\n\n_"${userData.userQuestion || 'Tu consulta anterior'}"_\n\n¿Es correcto o quieres modificarla?`,
    options: [
        { label: "Es correcto, enviar", nextStepId: 'support_emailLeadThankYou', value: 'email_question_confirm' },
        { label: "Quiero modificarla", nextStepId: 'support_rewriteQuestionForEmail', value: 'email_question_rewrite' }
    ],
  },
  support_rewriteQuestionForEmail: {
    id: 'support_rewriteQuestionForEmail',
    message: "De acuerdo, escribe de nuevo tu consulta para que la enviemos.",
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Escribe aquí tu consulta final...',
    validation: required("Escribe tu consulta."),
    action: async (input) => ({ userQuestion: input }),
    nextStepIdAfterInput: 'support_emailLeadThankYou',
  },
  support_emailLeadThankYou: { 
    id: 'support_emailLeadThankYou', 
    message: (userData) => `¡Gracias ${userData.name || ''}! Hemos recibido tu consulta. Te responderemos a ${userData.email} lo antes posible.`, 
    endFlow: true, 
    action: async (input, userData) => { 
        if(userData.formSubmitted) { return {}; }
        ensureLeadSent(await submitSupportEmailLead(userData));
        return { formSubmitted: true };
    },
    options: [{ label: 'Otra consulta', nextStepId: 'start' }, { label: 'Finalizar', nextStepId: 'endChat' }],
  },
  
  support_collectCallback_name_noFaq: { 
    id: 'support_collectCallback_name_noFaq', 
    message: 'Entendido, te llamaremos. Para ello, ¿tu nombre y apellidos?', 
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Nombre y Apellidos', 
    validation: validName,
    action: async (input) => ({ name: input }), 
    nextStepIdAfterInput: 'support_collectCallback_phone_noFaq', 
  },
  support_confirmCallbackQuestion: {
    id: 'support_confirmCallbackQuestion',
    message: (userData) => `El motivo de la llamada será sobre esta consulta:\n\n_"${userData.userQuestion || 'Tu duda anterior'}"_\n\n¿Es correcto o quieres especificar otro motivo?`,
    options: [
        { label: "Sí, es ese el motivo", nextStepId: 'support_callbackThankYou_noFaq', value: 'callback_question_confirm' },
        { label: "Quiero especificar otro", nextStepId: 'support_rewriteQuestionForCallback', value: 'callback_question_rewrite' }
    ],
  },
  support_rewriteQuestionForCallback: {
    id: 'support_rewriteQuestionForCallback',
    message: "De acuerdo. Escribe el motivo por el que quieres que te llamemos.",
    isUserInput: true, inputType: 'text', inputPlaceholder: 'Ej: Información sobre renting...',
    validation: required("Escribe tu consulta."),
    action: async (input) => ({ userQuestion: input }),
    nextStepIdAfterInput: 'support_callbackThankYou_noFaq',
  },
  support_callbackThankYou_noFaq: { 
    id: 'support_callbackThankYou_noFaq', 
    message: (userData) => `¡Entendido ${userData.name || ''}! Te llamaremos al ${userData.phone} para hablar sobre tu consulta.${confirmationNote(userData)}`,
    endFlow: true, 
    action: async (input, userData) => { 
        if(userData.formSubmitted) { return {}; }
        ensureLeadSent(await submitSupportCallbackLead(userData));
        return { formSubmitted: true };
    },
    options: [{ label: 'Otra consulta', nextStepId: 'start' }, { label: 'Finalizar', nextStepId: 'endChat' }], 
  },
};
