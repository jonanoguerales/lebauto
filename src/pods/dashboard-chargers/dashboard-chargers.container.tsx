import { getChargers } from "./api/dashboard-chargers.api";
import { DashboardChargers } from "./dashboard-chargers.component";

// Server Component: carga los cargadores con la sesión del usuario y se los pasa a la isla del CRUD.
// La página lo envuelve en <Suspense> con DashboardChargersSkeleton.
export async function DashboardChargersContainer() {
  const chargers = await getChargers();
  return <DashboardChargers chargers={chargers} />;
}
