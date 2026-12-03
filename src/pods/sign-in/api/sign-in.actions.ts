"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { getPublicEnv } from "@/core/env.public";
import { encodedRedirect } from "@/core/auth/encoded-redirect";

// Inicio de sesión (AC-22): con éxito va a /dashboard; si falla vuelve a /sign-in con ?error=… en la URL, que la
// página pinta en el HTML para que se vea sin JavaScript.
export const signInAction = async (formData: FormData) => {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const cookieStore = await cookies();

  const env = getPublicEnv();
  // Cliente propio del login: guarda las cookies con sus opciones completas (el de core/supabase/server
  // las convierte en cookies de sesión). Unificarlo con el de core/supabase/server es T-17.
  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session) {
    return encodedRedirect(
      "error",
      "/sign-in",
      error?.message || "Error en la autenticación"
    );
  }

  return redirect("/dashboard");
};
