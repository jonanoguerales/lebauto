import "server-only";
import type { Route } from "next";
import { redirect } from "next/navigation";

/**
 * Redirige a `path` con un mensaje codificado en la query (`?error=…` o `?success=…`).
 * Vive en core/auth porque la usan la acción del pod sign-in y las acciones de auth desactivadas que siguen en
 * app/actions/actions.ts hasta T-17: así no se duplica ni se importa entre pods.
 * `redirect()` lanza, así que esta función nunca devuelve.
 */
export function encodedRedirect(
  type: "error" | "success",
  path: string,
  message: string,
) {
  // URL no literal: la doc de typedRoutes pide `as Route`. Varias rutas de quien llama aún no existen (ver T-17).
  return redirect(`${path}?${type}=${encodeURIComponent(message)}` as Route);
}
