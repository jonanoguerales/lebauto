import { sortByField } from "@/common/helpers/sort";
import type { Car, VehicleSort } from "./dashboard-vehicles.vm";

type BadgeVariant = "default" | "destructive" | "secondary";

// Busca (sin distinguir mayúsculas) en marca, modelo, año, estado y ubicación, y ordena por el campo elegido.
// Los campos vacíos no cuentan: un coche sin ninguno de ellos no aparece ni con la búsqueda vacía (como antes).
export function filterAndSortVehicles(vehicles: Car[], searchTerm: string, sort: VehicleSort): Car[] {
  const term = searchTerm.toLowerCase();
  const filtered = vehicles.filter((vehicle) =>
    [vehicle.brand, vehicle.model, vehicle.year ? String(vehicle.year) : "", vehicle.condition, vehicle.location].some(
      (value) => (value ? value.toLowerCase().includes(term) : false),
    ),
  );
  return sortByField(filtered, sort);
}

// Color de la etiqueta del estado: «Nuevo» destaca, «Vendido» en rojo y el resto en gris.
export function conditionBadgeVariant(condition: string | undefined): BadgeVariant {
  if (condition === "Nuevo") return "default";
  if (condition === "Vendido") return "destructive";
  return "secondary";
}
