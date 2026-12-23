import { requireAdmin } from "@/core/auth/require-admin";
import { getDashboardOverview } from "./api/dashboard-overview.api";
import { DashboardOverview } from "./dashboard-overview.component";

// Server Component: lee las estadísticas con la sesión del usuario (cookies → ruta dinámica) y las pasa al
// componente. La página lo envuelve en <Suspense> con DashboardOverviewSkeleton. Si la consulta falla, aviso
// genérico sin detalle técnico (D-16).
// Solo admin (D-13): el layout no impide que la página se ejecute, así que sin permisos no se consulta nada.
export async function DashboardOverviewContainer() {
  if (!(await requireAdmin()).ok) return null;
  const overview = await getDashboardOverview();
  if (!overview) {
    return (
      <p role="alert" className="rounded-md border border-destructive/50 p-4 text-sm text-destructive-text">
        No se han podido cargar las estadísticas. Vuelve a intentarlo en unos minutos.
      </p>
    );
  }
  return <DashboardOverview overview={overview} />;
}
