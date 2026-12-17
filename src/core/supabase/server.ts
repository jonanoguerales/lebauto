import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicEnv } from "@/core/env.public";

// Cliente de servidor (Server Components, Server Actions y route handlers): lee la sesión de las cookies.
//
// Las cookies se escriben con las opciones que da @supabase/ssr, sin tocarlas (T-17b):
// - Al guardar la sesión, `maxAge` de 400 días: la sesión sobrevive a cerrar el navegador, igual que la que
//   refresca el proxy (core/supabase/proxy.ts). La duración real la manda Supabase Auth (refresh token y ajustes de
//   sesión del proyecto), no la cookie: signOut o una sesión revocada la invalidan aunque la cookie siga ahí.
// - Al borrarla (signOut o un refresh que falla), `maxAge: 0`: el navegador elimina la cookie. Si se quitase, la
//   cookie de sesión quedaría vacía en vez de borrarse (docs/design.md de @supabase/ssr, «Cookies as a database»).
export const createClient = async () => {
  const cookieStore = await cookies();
  const env = getPublicEnv();

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Llamado desde un Server Component, donde no se pueden escribir cookies: se puede ignorar porque el
            // proxy (src/proxy.ts) refresca la sesión en /dashboard y /sign-in (patrón de la guía de @supabase/ssr).
          }
        },
      },
    }
  );
};
