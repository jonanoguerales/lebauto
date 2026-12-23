import { unstable_rethrow } from "next/navigation";

export type FormAction<State> = (prev: State, formData: FormData) => Promise<State>;

/** Aviso cuando no llega la respuesta: el envío pudo procesarse, así que no se afirma que haya fallado. */
export const UNCONFIRMED_MESSAGE =
  "No hemos recibido respuesta y no sabemos si tu solicitud ha llegado. Comprueba tu conexión y vuelve a intentarlo.";

/**
 * Llama a una Server Action desde el navegador sin que un fallo de red o del servidor llegue a React, que desmontaría
 * la página para pintar `error.tsx`. En su lugar devuelve el estado de `onFailure`, construido con lo que se envió.
 * Los errores de control de Next (`redirect()`, `notFound()`) siguen su camino.
 */
export function withActionFailure<State>(
  action: FormAction<State>,
  onFailure: (formData: FormData) => State,
): FormAction<State> {
  return async (prev, formData) => {
    try {
      return await action(prev, formData);
    } catch (error) {
      unstable_rethrow(error);
      return onFailure(formData);
    }
  };
}
