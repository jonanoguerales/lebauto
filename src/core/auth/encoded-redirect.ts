import "server-only";
import type { Route } from "next";
import { redirect } from "next/navigation";

/**
 * Redirige a `path` con un mensaje codificado en la query (`?error=…` o `?success=…`).
 * Vive en core/auth porque es infraestructura de auth (hoy la usa la acción del pod sign-in).
 * `redirect()` lanza, así que esta función nunca devuelve.
 */
export function encodedRedirect(
  type: "error" | "success",
  path: string,
  message: string,
) {
  // URL no literal: la doc de typedRoutes pide `as Route`.
  return redirect(`${path}?${type}=${encodeURIComponent(message)}` as Route);
}
