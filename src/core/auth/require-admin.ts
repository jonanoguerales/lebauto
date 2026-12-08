import "server-only";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/core/supabase/server";
import { getUser } from "./get-user";

export type AdminCheck =
  | { ok: true; user: User }
  | { ok: false; reason: "unauthenticated" | "forbidden" };

/**
 * Comprueba en el servidor que la petición es de un administrador (D-13).
 * - Usuario: `getUser()`, que valida el JWT contra Supabase Auth (skill supabase-best-practices §4).
 * - Admin: `is_admin()` por RPC con el cliente de servidor; `authenticated` puede ejecutarla (migración 0004) y
 *   es la misma función que usan las políticas RLS, así que la app y la base no pueden discrepar.
 * Devuelve un resultado en vez de lanzar: las Server Actions lo convierten en un mensaje genérico tipado
 * (`{ ok: false, error }`) para el toast, y las páginas (T-17) podrán decidir entre `redirect('/sign-in')` y
 * un 403 según `reason`. Una excepción llegaría al cliente como error opaco y obligaría a un try/catch en
 * cada acción. Si la RPC falla se deniega (fail closed).
 */
export async function requireAdmin(): Promise<AdminCheck> {
  const user = await getUser();
  if (!user) return { ok: false, reason: "unauthenticated" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_admin");
  if (error) {
    console.error("Error comprobando is_admin():", error.code, error.message);
    return { ok: false, reason: "forbidden" };
  }
  return data === true ? { ok: true, user } : { ok: false, reason: "forbidden" };
}
