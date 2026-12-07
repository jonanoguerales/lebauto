import { FeaturesManager } from "./components/FeaturesManager";

// Presentación de /dashboard/caracteristicas: por ahora toda la pantalla es la isla de cliente del CRUD.
// TODO(T-15): un container de servidor cargará las características y se las pasará por props.
export function DashboardFeatures() {
  return <FeaturesManager />;
}
