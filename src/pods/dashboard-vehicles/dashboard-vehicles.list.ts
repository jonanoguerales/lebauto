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
