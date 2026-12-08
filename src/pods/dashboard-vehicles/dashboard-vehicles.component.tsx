import { VehiclesManager } from "./components/VehiclesManager";
import type { Car } from "./dashboard-vehicles.vm";

// Presentación de /dashboard/vehiculos: la isla del CRUD con los datos que carga el container.
// `vehicles` es null si la consulta falló: la isla muestra el aviso y una tabla vacía.
export function DashboardVehicles({ vehicles }: { vehicles: Car[] | null }) {
  return <VehiclesManager initialVehicles={vehicles ?? []} loadFailed={vehicles === null} />;
}
