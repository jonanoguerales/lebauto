import { UNCONFIRMED_MESSAGE } from "@/common/helpers/action-failure";

export const LEAD_MESSAGES = {
  failed: "No hemos podido enviar tu solicitud. Inténtalo de nuevo en unos minutos.",
  // Reintentar no lo arregla: se dice cómo salir.
  incomplete:
    "Nos faltan datos para enviar tu solicitud. Vuelve atrás para revisarlos o escríbenos desde la página de contacto.",
} as const;

/** El servidor contestó que el lead no se envió. Su mensaje es el que ve la persona. */
export class LeadNotSentError extends Error {}

/**
 * Las acciones de leads no lanzan: contestan `success: false`. Aquí se convierte en un error para que el chat vuelva a la
 * pregunta, igual que con la red cortada, en vez de dar las gracias por algo que no se envió.
 */
export function ensureLeadSent(result: { success: boolean; incomplete?: boolean }): void {
  if (!result.success) throw new LeadNotSentError(result.incomplete ? LEAD_MESSAGES.incomplete : LEAD_MESSAGES.failed);
}

/** Aviso para la conversación. Sin respuesta del servidor (red cortada, 500) no se sabe si llegó. */
export function leadFailureMessage(error: unknown): string {
  return error instanceof LeadNotSentError ? error.message : UNCONFIRMED_MESSAGE;
}
