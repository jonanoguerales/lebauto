import type { LucideIcon } from "lucide-react";

// ViewModel de la portada del dashboard. Hoy se rellena con datos de ejemplo (dashboard-overview.data.ts);
// en T-16 (AC-28) una consulta real devolverá este mismo VM y los componentes no cambiarán.

export interface OverviewStat {
  id: string;
  title: string;
  /** Valor ya formateado para mostrar. */
  value: string;
  /** Variación respecto al periodo anterior, ya redactada. */
  change: string;
  icon: LucideIcon;
}

export interface MonthlySales {
  month: string;
  ventas: number;
}

export interface VehicleTypeShare {
  name: string;
  value: number;
  /** Color del sector: token CSS de los gráficos (`var(--chart-n)`). */
  color: string;
}

export type RecentVehicleStatus = "Disponible" | "Vendido" | "Reservado";

export interface RecentVehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  status: RecentVehicleStatus;
  /** Fecha de alta en formato ISO `YYYY-MM-DD`. */
  addedAt: string;
}

export interface DashboardOverviewVm {
  stats: OverviewStat[];
  monthlySales: MonthlySales[];
  vehicleTypes: VehicleTypeShare[];
  recentVehicles: RecentVehicle[];
}
