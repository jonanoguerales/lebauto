import { FeaturesManager } from "./components/FeaturesManager";
import type { Feature } from "./dashboard-features.vm";

// Presentación de /dashboard/caracteristicas: la isla del CRUD con los datos que carga el container.
// `features` es null si la consulta falló: la isla muestra el aviso y una tabla vacía.
export function DashboardFeatures({ features }: { features: Feature[] | null }) {
  return <FeaturesManager initialFeatures={features ?? []} loadFailed={features === null} />;
}
