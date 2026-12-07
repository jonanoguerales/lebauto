import type { RecentVehicleStatus } from "./dashboard-overview.vm";

// Lógica pura de presentación de la portada del dashboard (sin React ni recharts), para poder probarla aislada.

export type StatusBadgeVariant = "default" | "destructive" | "secondary";

export function statusBadgeVariant(status: RecentVehicleStatus): StatusBadgeVariant {
  if (status === "Disponible") return "default";
  if (status === "Vendido") return "destructive";
  return "secondary";
}

/** Etiqueta de un sector del gráfico de distribución: «SUV 45%». `percent` va de 0 a 1. */
export function formatShareLabel(name: string | undefined, percent: number | undefined): string {
  return `${name} ${((percent ?? 0) * 100).toFixed(0)}%`;
}
