"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/core/supabase/server";
import { toSignInErrorMessage } from "../sign-in.mappers";
import { signInSchema, type SignInState } from "../sign-in.schema";

/**
 * Inicio de sesión (AC-22) para `useActionState`. Con éxito va a /dashboard; si falla devuelve el estado con el
 * error, que React pinta también sin JavaScript (el formulario se envía como POST y el servidor responde con la
 * página ya renderizada con ese estado).
 * Usa el cliente de servidor común: guarda las cookies de sesión con sus opciones (core/supabase/server.ts).
 */
export async function signInAction(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail.trim() : "";

  const parsed = signInSchema.safeParse({ email: rawEmail, password: formData.get("password") });
  if (!parsed.success) {
    return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors, email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.session) {
    // Solo el código técnico, sin el email ni el mensaje de Supabase (que puede incluirlo).
    console.error("Error al iniciar sesión:", error?.code ?? error?.name ?? "sin sesión", error?.status ?? "");
    return { status: "error", message: toSignInErrorMessage(error), email: parsed.data.email };
  }

  redirect("/dashboard");
}
