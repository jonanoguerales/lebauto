import "server-only";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv } from "@/core/env.public";

// Cabeceras anti-caché que @supabase/ssr pasa a setAll al escribir cookies de sesión.
const SESSION_CACHE_HEADERS = ["cache-control", "expires", "pragma"] as const;

/**
 * Redirección que conserva lo que `setAll` dejó en `sessionResponse`: las cookies de sesión refrescadas y las
 * cabeceras anti-caché (patrón de la guía «Creating a client» de Supabase para devolver otra respuesta desde el
 * proxy). Sin esto, un token refrescado se perdería en la redirección y el navegador quedaría desincronizado.
 */
function redirectKeepingSession(
  request: NextRequest,
  pathname: "/sign-in" | "/dashboard",
  sessionResponse: NextResponse,
) {
  const redirect = NextResponse.redirect(new URL(pathname, request.url));
  sessionResponse.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  for (const header of SESSION_CACHE_HEADERS) {
    const value = sessionResponse.headers.get(header);
    if (value) redirect.headers.set(header, value);
  }
  return redirect;
}

// Refresca la sesión de Supabase en el proxy (solo /dashboard y /sign-in, ver src/proxy.ts).
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = getPublicEnv();

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
          // Cabeceras anti-caché que da @supabase/ssr al escribir cookies de sesión.
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    }
  );

  // getUser() valida el JWT contra Supabase Auth (skill supabase-best-practices §4).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isDashboardRoute = request.nextUrl.pathname.startsWith("/dashboard");
  const isAuthRoute = request.nextUrl.pathname.startsWith("/sign-in");

  if (!user && isDashboardRoute) {
    return redirectKeepingSession(request, "/sign-in", response);
  }

  if (user && isAuthRoute) {
    return redirectKeepingSession(request, "/dashboard", response);
  }
  return response;
}
