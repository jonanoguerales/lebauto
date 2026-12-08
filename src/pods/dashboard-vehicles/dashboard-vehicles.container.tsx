import { getDashboardCars } from "./api/dashboard-vehicles.api";
import { DashboardVehicles } from "./dashboard-vehicles.component";

// Server Component: carga los coches con la sesión del usuario y se los pasa a la isla del CRUD.
// La página lo envuelve en <Suspense> con DashboardVehiclesSkeleton.
export async function DashboardVehiclesContainer() {
  const vehicles = await getDashboardCars();
  return <DashboardVehicles vehicles={vehicles} />;
}
