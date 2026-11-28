import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/core/env.public";

// Cliente anónimo de servidor, sin cookies ni sesión: para lecturas públicas (RLS `anon`) dentro de `'use cache'`,
// donde no se puede llamar a `cookies()` (docs de Next 16: directives/use-cache, «Request-time APIs»).
// Para todo lo que dependa del usuario se usa `@/core/supabase/server`.
export function createPublicClient() {
  const env = getPublicEnv();

  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
