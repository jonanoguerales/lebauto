import type { ChatStep } from '../chatbot.vm';

export const generalFlowSteps: Record<string, ChatStep> = {
  start: {
    id: 'start',
    message: '¡Hola! Soy Lebi, tu asistente virtual de Lebauto. ¿Cómo te podemos ayudar?',
    options: [
      { label: 'Comprar un coche', nextStepId: 'buyCar_start', value: 'comprar_coche' },
      { label: 'Vender mi coche', nextStepId: 'sellCar_askName', value: 'vender_coche' },
      { label: 'Renting', nextStepId: 'renting_askName', value: 'renting' },
      { label: 'Soporte al cliente', nextStepId: 'support_entry', value: 'soporte' },
    ],
  },
  endChat: {
    id: 'endChat',
    message: '¡Gracias por chatear con Lebi! Que tengas un buen día.',
    options: [ { label: 'Iniciar nueva consulta', nextStepId: 'start', value: 'restart_chat' } ],
  },
};
