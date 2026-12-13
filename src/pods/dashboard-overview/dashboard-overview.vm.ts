// ViewModel de la portada del dashboard (AC-28): todo llega ya calculado y formateado desde el mapper, y es
// serializable para poder pasarlo a las islas de cliente de los gráficos.

/** Clave de cada tarjeta; el componente la traduce a su icono (el VM no lleva componentes de React). */
export type OverviewStatId = "vehicles" | "additions" | "inventory" | "average";

export interface OverviewStat {
  id: OverviewStatId;
  title: string;
  /** Valor ya formateado para mostrar. */
  value: string;
  /** Explicación breve y veraz del valor (sin porcentajes inventados). */
  change: string;
}

export interface MonthlyAdditions {
  /** Etiqueta corta del eje: «Dic». */
  month: string;
  /** Mes completo para el tooltip y la tabla accesible: «diciembre de 2026». */
  label: string;
  count: number;
}

export interface DistributionSlice {
  name: string;
  count: number;
  /** Porcentaje entero sobre el total (0-100). */
  percent: number;
  /** Color del sector (`var(--chart-n)`); recharts lo lee de cada entrada. */
  fill: string;
}

export interface RecentVehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  /** Precio ya formateado en euros. */
  price: string;
  condition: string;
  /** Instante de alta (ISO) para `<time dateTime>`. */
  addedAt: string;
  /** Fecha de alta en es-ES, zona Europe/Madrid: «13 dic 2026». */
  addedAtLabel: string;
}

export interface DashboardOverviewVm {
  stats: OverviewStat[];
  monthlyAdditions: MonthlyAdditions[];
  bodyTypes: DistributionSlice[];
  fuels: DistributionSlice[];
  recentVehicles: RecentVehicle[];
}
