import { ensureLeadSent } from "../chatbot.lead";
import { required, validEmail, validName, validPhone } from '../chatbot.validation';
import type { ChatStep } from '../chatbot.vm';
import { submitSellCarChatLead, submitPhoneValuationLead } from '../api/chatbot.actions';

export const sellCarFlowSteps: Record<string, ChatStep> = {
  sellCar_askName: {
    id: 'sellCar_askName',
    message: '¡Perfecto! Para tasar tu coche, primero dime tu nombre.',
    isUserInput: true,
    inputType: 'text',
    inputPlaceholder: 'Escribe tu nombre...',
    validation: validName,
    action: async (input) => ({ 
      name: input, 
      formSubmitted: false 
    }),
    nextStepIdAfterInput: 'sellCar_options',
  },
  sellCar_options: {
    id: "sellCar_options",
    message: (userData) =>
      `Gracias ${userData.name || ""}. ¿Cómo quieres proceder?`,
    options: [
      {
        label: "Iniciar tasación en el chat",
        nextStepId: "sellCar_askBrand",
        value: "start_chat_valuation",
      },
      {
        label: "Prefiero que me llaméis",
        nextStepId: "sellCar_callback_askBrand",
        value: "request_valuation_callback",
      },
      {
        label: "Tengo otra duda",
        nextStepId: "start",
        value: "other_doubt_sell_car",
      },
    ],
  },

  // --- Sub-flujo: Tasación en el chat ---
  sellCar_askBrand: {
    id: "sellCar_askBrand",
    message: "Empecemos. ¿Cuál es la marca de tu coche?",
    isUserInput: true,
    inputType: "text",
    inputPlaceholder: "Ej: Audi, BMW...",
    validation: required("Escribe la marca."),
    action: async (input) => ({ brand: input }),
    nextStepIdAfterInput: "sellCar_askModel",
  },
  sellCar_askModel: {
    id: "sellCar_askModel",
    message: (userData) => `Marca: ${userData.brand}. Ahora, dime el modelo.`,
    isUserInput: true,
    inputType: "text",
    inputPlaceholder: "Ej: A4, Serie 3...",
    validation: required("Escribe el modelo."),
    action: async (input) => ({ model: input }),
    nextStepIdAfterInput: "sellCar_askYear",
  },
  sellCar_askYear: {
    id: "sellCar_askYear",
    message: (userData) => `Modelo: ${userData.model}. ¿De qué año es?`,
    isUserInput: true,
    inputType: "number",
    inputPlaceholder: "Ej: 2020",
    validation: (input) => {
      const year = Number(input);
      if (isNaN(year) || year < 1980 || year > new Date().getFullYear() + 1) {
        return "Por favor, introduce un año válido.";
      }
      return null;
    },
    action: async (input) => ({ year: input }),
    nextStepIdAfterInput: "sellCar_askKilometers",
  },
  sellCar_askKilometers: {
    id: "sellCar_askKilometers",
    message: (userData) => `Año: ${userData.year}. ¿Cuántos kilómetros tiene?`,
    isUserInput: true,
    inputType: "number",
    inputPlaceholder: "Ej: 80000",
    validation: (input) => (input.trim() && Number(input) >= 0 ? null : "Escribe los kilómetros en números."),
    action: async (input) => ({ kilometers: input }),
    nextStepIdAfterInput: "sellCar_askFuel",
  },
  sellCar_askFuel: {
    id: "sellCar_askFuel",
    message: (userData) =>
      `Kilómetros: ${Number(userData.kilometers || 0).toLocaleString(
        "es-ES"
      )} km. ¿Qué tipo de combustible usa?`,
    options: ["Gasolina", "Diésel", "Híbrido", "Eléctrico", "GLP", "Otro"].map(
      (fuel) => ({
        label: fuel,
        nextStepId: "sellCar_askComments",
        value: fuel,
      })
    ),
    action: async (value) => ({ fuel: value }),
  },
  sellCar_askComments: {
    id: "sellCar_askComments",
    message: (userData) =>
      `Combustible: ${userData.fuel}. Por último, ¿quieres añadir algún comentario sobre el estado o equipamiento? (Opcional)`,
    isUserInput: true,
    inputType: "text",
    inputPlaceholder: "Escribe aquí o pulsa enviar para omitir...",
    action: async (input) => ({ comments: input }),
    nextStepIdAfterInput: "sellCar_askContactInfo",
  },
 sellCar_askContactInfo: {
    id: 'sellCar_askContactInfo',
    message: '¡Genial! Ya casi hemos terminado. Necesito tu email y teléfono para enviarte la tasación.',
    isUserInput: true,
    inputType: 'email',
    inputPlaceholder: 'tu@email.com',
    validation: validEmail,
    action: async (input) => ({ email: input }),
    nextStepIdAfterInput: 'sellCar_askPhoneContact',
  },
  sellCar_askPhoneContact: {
    id: 'sellCar_askPhoneContact',
    message: `Email guardado. Ahora, tu teléfono de contacto.`,
    isUserInput: true,
    inputType: 'tel',
    inputPlaceholder: '+34 6XX XXX XXX',
    validation: validPhone,
    action: async (input) => ({ phone: input }),
    nextStepIdAfterInput: 'sellCar_confirmAndSend',
  },

  sellCar_confirmAndSend: {
    id: 'sellCar_confirmAndSend',
    message: (userData) => `¡Perfecto! Por favor, revisa que todos los datos sean correctos antes de enviar:\n
- **Coche:** ${userData.brand} ${userData.model} (${userData.year})
- **Km:** ${Number(userData.kilometers || 0).toLocaleString('es-ES')}
- **Combustible:** ${userData.fuel}
- **Contacto:** ${userData.email} / ${userData.phone}
- **Comentarios:** ${userData.comments || 'No'}\n
Si todo está bien, pulsa confirmar. Si necesitas corregir algo, usa el botón "Atrás".`,
    options: [
        { label: '✅ Confirmar y Enviar', nextStepId: 'sellCar_finalThankYou', value: 'confirm_valuation' },
    ],
  },

  sellCar_finalThankYou: {
      id: 'sellCar_finalThankYou',
      message: '¡Gracias! Hemos recibido tu solicitud de tasación. Nuestro equipo se pondrá en contacto contigo muy pronto.',
      endFlow: true,
      action: async (input, userData) => {
        if (userData.formSubmitted) return {};
        ensureLeadSent(await submitSellCarChatLead(userData));
        return { formSubmitted: true }; 
      },
      options: [
          { label: 'Hacer otra consulta', nextStepId: 'start', value: 'new_query_after_valuation' }
      ],
  },

  // --- Sub-flujo: "Prefiero que me llaméis" para tasación ---
  sellCar_callback_askBrand: {
    id: "sellCar_callback_askBrand",
    message:
      "Entendido. Para adelantar trabajo a nuestro tasador, ¿cuál es la marca de tu coche?",
    isUserInput: true,
    inputType: "text",
    inputPlaceholder: "Ej: Audi, BMW...",
    validation: required("Escribe la marca."),
    action: async (input) => ({ brand: input }),
    nextStepIdAfterInput: "sellCar_callback_askModel",
  },
  sellCar_callback_askModel: {
    id: "sellCar_callback_askModel",
    message: (userData) => `Marca: ${userData.brand}. Y ¿el modelo?`,
    isUserInput: true,
    inputType: "text",
    inputPlaceholder: "Ej: A4, Serie 3...",
    validation: required("Escribe el modelo."),
    action: async (input) => ({ model: input }),
    nextStepIdAfterInput: "sellCar_callback_askPhone",
  },
  sellCar_callback_askPhone: {
    id: 'sellCar_callback_askPhone',
    message: (userData) => `¡Genial! Para que un asesor te llame y te de una tasación para tu ${userData.brand} ${userData.model}, ¿cuál es tu número de teléfono?`,
    isUserInput: true,
    inputType: 'tel',
    inputPlaceholder: '+34 6XX XXX XXX',
    validation: validPhone,
    action: async (input) => ({ phone: input }),
    nextStepIdAfterInput: 'sellCar_callback_confirmPhone', 
  },

  sellCar_callback_confirmPhone: {
    id: 'sellCar_callback_confirmPhone',
    message: (userData) => `Has introducido el número: ${userData.phone}. ¿Es correcto?`,
    options: [
      { label: 'Sí, es correcto', nextStepId: 'sellCar_callback_finalThankYou', value: 'phone_confirm_yes' },
      { label: 'No, quiero cambiarlo', nextStepId: 'sellCar_callback_askPhone', value: 'phone_confirm_no' },
    ],
  },

  sellCar_callback_finalThankYou: {
      id: 'sellCar_callback_finalThankYou',
      message: (userData) => `¡Perfecto, ${userData.name || ''}! Hemos avisado a nuestro equipo...`,
      endFlow: true, 
      action: async (input, userData) => {
          if (userData.formSubmitted) return {};
          ensureLeadSent(await submitPhoneValuationLead(userData));
          return { formSubmitted: true }; 
      },
      options: [
          { label: 'Hacer otra consulta', nextStepId: 'start' }
      ],
  }
};
