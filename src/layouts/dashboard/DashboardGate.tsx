import { redirect } from "next/navigation";
import { requireAdmin } from "@/core/auth/require-admin";
import { AccessDenied } from "./components/AccessDenied";
import { DashboardLayout } from "./DashboardLayout";

/**
 * Guarda del dashboard (D-13, AC-23): comprueba en el servidor que hay sesión y que el usuario es admin antes de
 * pintar el marco y la página.
 * - Sin sesión → /sign-in. El proxy ya responde 307 antes de llegar aquí; esto cubre una sesión que caduque entre
 *   el proxy y el render.
 * - Con sesión sin permisos → «Acceso denegado», sin marco ni `children`.
 * Lee cookies, así que va dentro de <Suspense> en el layout de la ruta: el fallback es el shell estático (◐).
 * No es la única barrera: cada Server Action llama a requireAdmin() y la RLS protege las lecturas y escrituras.
 */
export async function DashboardGate({ children }: { children: React.ReactNode }) {
  const access = await requireAdmin();
  if (!access.ok) {
    if (access.reason === "unauthenticated") redirect("/sign-in");
    return <AccessDenied />;
  }
  return <DashboardLayout email={access.user.email}>{children}</DashboardLayout>;
}
