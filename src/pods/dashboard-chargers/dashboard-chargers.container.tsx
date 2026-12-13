import { requireAdmin } from "@/core/auth/require-admin";
import { getChargers } from "./api/dashboard-chargers.api";
import { DashboardChargers } from "./dashboard-chargers.component";

// Server Component: carga los cargadores con la sesión del usuario y se los pasa a la isla del CRUD.
// La página lo envuelve en <Suspense> con DashboardChargersSkeleton.
// Solo admin (D-13): el layout no impide que la página se ejecute, así que sin permisos no se consulta nada.
export async function DashboardChargersContainer() {
  if (!(await requireAdmin()).ok) return null;
  const chargers = await getChargers();
  return <DashboardChargers chargers={chargers} />;
}
