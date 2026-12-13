import { requireAdmin } from "@/core/auth/require-admin";
import { getDashboardCars, getDashboardFeatures } from "./api/dashboard-vehicles.api";
import { DashboardVehicles } from "./dashboard-vehicles.component";

// Server Component: carga en paralelo los coches y las características (para su diálogo) con la sesión del
// usuario y se los pasa a la isla del CRUD. La página lo envuelve en <Suspense> con DashboardVehiclesSkeleton.
// Solo admin (D-13): el layout no impide que la página se ejecute, así que sin permisos no se consulta nada.
export async function DashboardVehiclesContainer() {
  if (!(await requireAdmin()).ok) return null;
  const [vehicles, features] = await Promise.all([getDashboardCars(), getDashboardFeatures()]);
  return <DashboardVehicles vehicles={vehicles} features={features} />;
}
