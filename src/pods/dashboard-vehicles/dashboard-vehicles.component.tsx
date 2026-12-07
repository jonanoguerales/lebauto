import { VehiclesManager } from "./components/VehiclesManager";

// Presentación de /dashboard/vehiculos: por ahora toda la pantalla es la isla de cliente del CRUD.
// TODO(T-15): un container de servidor cargará los vehículos y se los pasará por props.
export function DashboardVehicles() {
  return <VehiclesManager />;
}
