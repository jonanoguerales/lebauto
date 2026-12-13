import type { Car } from "./dashboard-vehicles.vm";

// Actualizaciones de la lista local tras cada operación del CRUD (sin volver a pedir los vehículos).

export function replaceVehicle(vehicles: Car[], id: string, updated: Car): Car[] {
  return vehicles.map((vehicle) => (vehicle.id === id ? updated : vehicle));
}

export function patchVehicle(vehicles: Car[], id: string, patch: Partial<Car>): Car[] {
  return vehicles.map((vehicle) => (vehicle.id === id ? { ...vehicle, ...patch } : vehicle));
}

export function removeVehicle(vehicles: Car[], id: string): Car[] {
  return vehicles.filter((vehicle) => vehicle.id !== id);
}

export type VehicleChange =
  | { type: "create"; vehicle: Car }
  | { type: "update"; vehicle: Car }
  | { type: "delete"; id: string };

// Aplica un alta, edición o baja a la lista. La usan el estado optimista y el estado confirmado de la isla.
export function applyVehicleChange(vehicles: Car[], change: VehicleChange): Car[] {
  if (change.type === "create") return [...vehicles, change.vehicle];
  if (change.type === "update") return replaceVehicle(vehicles, change.vehicle.id, change.vehicle);
  return removeVehicle(vehicles, change.id);
}
