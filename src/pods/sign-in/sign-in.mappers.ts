/** Lo que se usa de un AuthError de Supabase (o `null` si no hubo error pero tampoco sesión). */
export type AuthFailure = { status?: number; code?: string } | null;

export const SIGN_IN_MESSAGES = {
  credentials: "Email o contraseña incorrectos.",
  rateLimited: "Demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.",
  unavailable: "No hemos podido iniciar sesión ahora mismo. Inténtalo de nuevo en unos minutos.",
  unconfirmed: "No hemos recibido respuesta. Comprueba tu conexión y vuelve a intentarlo.",
} as const;

/**
 * Traduce un fallo de `signInWithPassword` a un mensaje en español para la persona (AC-22).
 * Ningún mensaje revela si el email existe: «email sin confirmar», «usuario bloqueado» o «credenciales inválidas»
 * dan todos el mismo texto. Solo se separan los fallos que no dependen de la cuenta: el límite de peticiones
 * (por IP en Supabase Auth) y el servicio caído o sin red, para que no se culpe a la contraseña.
 */
export function toSignInErrorMessage(error: AuthFailure): string {
  if (error?.status === 429 || error?.code === "over_request_rate_limit") return SIGN_IN_MESSAGES.rateLimited;
  if (error && (!error.status || error.status >= 500)) return SIGN_IN_MESSAGES.unavailable;
  return SIGN_IN_MESSAGES.credentials;
}
