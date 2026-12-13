import { formatCurrency } from "@/common/helpers/format-price";
import type { OverviewRecentRow, OverviewStatsRow } from "./api/dashboard-overview.api-model";
import type { DashboardOverviewVm, DistributionSlice, MonthlyAdditions, OverviewStat } from "./dashboard-overview.vm";

// Lógica pura (AC-28): de las filas de `cars` al VM. Los meses son naturales en Europe/Madrid.

const TIME_ZONE = "Europe/Madrid";
const MONTHS = 12;
const MAX_SLICES = 5;
export const OTHERS_LABEL = "Otros";
export const UNSPECIFIED_LABEL = "Sin especificar";

const monthParts = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, year: "numeric", month: "numeric" });
const shortMonth = new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" });
const longMonth = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: "UTC" });
const addedAtFormat = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeZone: TIME_ZONE });
const countFormat = new Intl.NumberFormat("es-ES");

/** Mes natural en Madrid como número correlativo (año * 12 + mes 0-11), para comparar y restar meses. */
export function madridMonthIndex(date: Date): number {
  const parts = monthParts.formatToParts(date);
  const value = (type: "year" | "month") => Number(parts.find((part) => part.type === type)?.value);
  return value("year") * 12 + value("month") - 1;
}

function monthLabels(index: number): Pick<MonthlyAdditions, "month" | "label"> {
  const date = Date.UTC(Math.floor(index / 12), index % 12, 15);
  const short = shortMonth.format(date).replace(".", "");
  return { month: short.charAt(0).toUpperCase() + short.slice(1), label: longMonth.format(date) };
}

/** Altas de los últimos 12 meses (incluido el actual), en orden cronológico y con 0 en los meses sin altas. */
export function mapMonthlyAdditions(rows: Pick<OverviewStatsRow, "created_at">[], now: Date): MonthlyAdditions[] {
  const current = madridMonthIndex(now);
  const counts = new Map<number, number>();
  for (const { created_at } of rows) {
    const index = madridMonthIndex(new Date(created_at));
    counts.set(index, (counts.get(index) ?? 0) + 1);
  }
  return Array.from({ length: MONTHS }, (_, i) => {
    const index = current - (MONTHS - 1) + i;
    return { ...monthLabels(index), count: counts.get(index) ?? 0 };
  });
}

/** Reparto por categoría, de mayor a menor; con más de 5 categorías, las restantes se suman en «Otros». */
export function mapDistribution(values: string[]): DistributionSlice[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const name = value.trim() || UNSPECIFIED_LABEL;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const sorted = [...counts].sort(([nameA, a], [nameB, b]) => b - a || nameA.localeCompare(nameB, "es"));
  const groups: [string, number][] =
    sorted.length > MAX_SLICES
      ? [
          ...sorted.slice(0, MAX_SLICES - 1),
          [OTHERS_LABEL, sorted.slice(MAX_SLICES - 1).reduce((sum, [, count]) => sum + count, 0)],
        ]
      : sorted;
  return groups.map(([name, count], i) => ({
    name,
    count,
    percent: Math.round((count * 100) / values.length),
    fill: `var(--chart-${i + 1})`,
  }));
}

function additionsChange(current: number, previous: number): string {
  const diff = current - previous;
  if (diff === 0) return "Igual que el mes pasado";
  return `${countFormat.format(Math.abs(diff))} ${diff > 0 ? "más" : "menos"} que el mes pasado`;
}

function mapStats(rows: OverviewStatsRow[], monthly: MonthlyAdditions[]): OverviewStat[] {
  const total = rows.length;
  const inventory = rows.reduce((sum, { price }) => sum + Number(price), 0);
  const [previous, current] = monthly.slice(-2).map(({ count }) => count);
  return [
    { id: "vehicles", title: "Total de vehículos", value: countFormat.format(total), change: "Vehículos publicados" },
    {
      id: "additions",
      title: "Altas este mes",
      value: countFormat.format(current),
      change: additionsChange(current, previous),
    },
    {
      id: "inventory",
      title: "Valor del inventario",
      value: formatCurrency(inventory),
      change: "Suma de precios publicados",
    },
    {
      id: "average",
      title: "Precio medio",
      value: formatCurrency(total === 0 ? 0 : inventory / total),
      change: "Media de precios publicados",
    },
  ];
}

export function mapDashboardOverview(
  rows: OverviewStatsRow[],
  recent: OverviewRecentRow[],
  now: Date,
): DashboardOverviewVm {
  const monthlyAdditions = mapMonthlyAdditions(rows, now);
  return {
    stats: mapStats(rows, monthlyAdditions),
    monthlyAdditions,
    bodyTypes: mapDistribution(rows.map(({ body_type }) => body_type)),
    fuels: mapDistribution(rows.map(({ fuel }) => fuel)),
    recentVehicles: recent.map((row) => ({
      id: row.id,
      brand: row.brand,
      model: row.model,
      year: row.year,
      price: formatCurrency(Number(row.price)),
      condition: row.condition,
      addedAt: row.created_at,
      addedAtLabel: addedAtFormat.format(new Date(row.created_at)),
    })),
  };
}
