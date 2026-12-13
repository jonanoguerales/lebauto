import { VehiclesManager } from "./components/VehiclesManager";
import type { Car, Feature } from "./dashboard-vehicles.vm";

// Presentación de /dashboard/vehiculos: la isla del CRUD con los datos que carga el container.
// Cada lista es null si su consulta falló: la isla muestra el aviso y sigue con una lista vacía.
export function DashboardVehicles({ vehicles, features }: { vehicles: Car[] | null; features: Feature[] | null }) {
  return (
    <VehiclesManager
      initialVehicles={vehicles ?? []}
      loadFailed={vehicles === null}
      initialFeatures={features ?? []}
      featuresLoadFailed={features === null}
    />
  );
}
