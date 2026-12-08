import { ChargersManager } from "./components/ChargersManager";
import type { Charger } from "./dashboard-chargers.vm";

// Presentación de /dashboard/cargadores: la isla del CRUD con los datos que carga el container.
// `chargers` es null si la consulta falló: la isla muestra el aviso y una tabla vacía.
export function DashboardChargers({ chargers }: { chargers: Charger[] | null }) {
  return <ChargersManager initialChargers={chargers ?? []} loadFailed={chargers === null} />;
}
