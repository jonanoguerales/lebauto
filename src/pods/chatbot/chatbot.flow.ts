import type { ChatStep } from './chatbot.vm';
import { generalFlowSteps } from './flows/general.flow';
import { buyCarFlowSteps } from './flows/buy-car.flow';
import { sellCarFlowSteps } from './flows/sell-car.flow';
import { rentingFlowSteps } from './flows/renting.flow';
import { supportFlowSteps } from './flows/support.flow';
import { recommendationFlowSteps } from './flows/recommendation.flow';

// Todos los pasos del chatbot guiado (AC-19), indexados por id. Cada flujo vive en `flows/`.
export const chatFlow: Record<string, ChatStep> = {
  ...generalFlowSteps,
  ...buyCarFlowSteps,
  ...sellCarFlowSteps,
  ...rentingFlowSteps,
  ...supportFlowSteps,
  ...recommendationFlowSteps,
};
