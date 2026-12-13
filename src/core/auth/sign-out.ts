"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/core/supabase/server";

/**
 * Cierra la sesión en el servidor y vuelve a /sign-in (AC-29). Server Action para `<form action>`: funciona sin
 * JavaScript. Usa el cliente de servidor, que borra las cookies de sesión al escribirlas con `cookies()` (en una
 * Server Action sí se pueden escribir). La usan la pantalla «Acceso denegado» y, desde T-17b, el AuthButton.
 * Si Supabase falla (p. ej. sin red) la sesión sigue viva y el proxy devuelve /sign-in a /dashboard: una sola
 * redirección hasta la misma pantalla, nunca un bucle. El error se registra sin datos personales.
 */
export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) console.error("Error al cerrar sesión:", error.code ?? error.name);
  redirect("/sign-in");
}
