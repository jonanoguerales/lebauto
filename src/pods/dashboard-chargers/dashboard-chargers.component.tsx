import { ChargersManager } from "./components/ChargersManager";

// Presentación de /dashboard/cargadores: por ahora toda la pantalla es la isla de cliente del CRUD.
// TODO(T-15): un container de servidor cargará los cargadores y se los pasará por props.
export function DashboardChargers() {
  return <ChargersManager />;
}
