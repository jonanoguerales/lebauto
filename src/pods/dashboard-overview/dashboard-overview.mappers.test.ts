import { describe, expect, it } from "vitest";
import { formatCurrency } from "@/common/helpers/format-price";
import type { OverviewRecentRow, OverviewStatsRow } from "./api/dashboard-overview.api-model";
import { vehiclesLabel } from "./components/chart-labels";
import {
  madridMonthIndex,
  mapDashboardOverview,
  mapDistribution,
  mapMonthlyAdditions,
  OTHERS_LABEL,
  UNSPECIFIED_LABEL,
} from "./dashboard-overview.mappers";

// T-16 · AC-28 (specs/001-lebauto.md): estadísticas reales de la portada del dashboard.
const NOW = new Date("2026-12-13T10:00:00Z");

const row = (created_at: string, extra: Partial<OverviewStatsRow> = {}): OverviewStatsRow => ({
  price: 10000,
  body_type: "SUV",
  fuel: "Gasolina",
  created_at,
  ...extra,
});

describe("dashboard-overview.mappers · altas por mes (AC-28)", () => {
  it("cuenta el mes natural en Europe/Madrid, no en UTC", () => {
    // 30 nov 23:30 UTC ya es 1 dic en Madrid (UTC+1).
    expect(madridMonthIndex(new Date("2026-11-30T23:30:00Z"))).toBe(2026 * 12 + 11);
    expect(madridMonthIndex(new Date("2026-11-30T22:30:00Z"))).toBe(2026 * 12 + 10);
  });

  it("devuelve los 12 últimos meses con el actual al final, en español y con 0 en los meses sin altas", () => {
    const months = mapMonthlyAdditions(
      [row("2026-12-01T08:00:00Z"), row("2026-11-30T23:30:00Z"), row("2026-01-15T10:00:00Z"), row("2025-12-31T22:59:00Z")],
      NOW,
    );
    expect(months).toHaveLength(12);
    expect(months[0]).toEqual({ month: "Ene", label: "enero de 2026", count: 1 });
    expect(months[11]).toEqual({ month: "Dic", label: "diciembre de 2026", count: 2 });
    expect(months.slice(1, 11).every(({ count }) => count === 0)).toBe(true);
    expect(months.map(({ month }) => month)).toContain("Sept");
  });

  it("cruza el cambio de año (diciembre del año anterior al principio)", () => {
    const months = mapMonthlyAdditions([], new Date("2027-11-02T10:00:00Z"));
    expect(months[0].label).toBe("diciembre de 2026");
    expect(months[11].label).toBe("noviembre de 2027");
  });
});

describe("dashboard-overview.mappers · distribución (AC-28)", () => {
  it("trata el valor vacío como «Sin especificar» y ordena de mayor a menor con colores del tema", () => {
    const slices = mapDistribution(["SUV", "", "SUV", "  ", "Berlina", "SUV"]);
    expect(slices).toEqual([
      { name: "SUV", count: 3, percent: 50, fill: "var(--chart-1)" },
      { name: UNSPECIFIED_LABEL, count: 2, percent: 33, fill: "var(--chart-2)" },
      { name: "Berlina", count: 1, percent: 17, fill: "var(--chart-3)" },
    ]);
  });

  it("con 5 categorías no agrupa; con más de 5 suma el resto en «Otros» (máximo 5 sectores)", () => {
    expect(mapDistribution(["A", "B", "C", "D", "E"]).map(({ name }) => name)).toEqual(["A", "B", "C", "D", "E"]);
    const slices = mapDistribution(["A", "A", "A", "B", "B", "C", "D", "E", "F"]);
    expect(slices).toHaveLength(5);
    expect(slices.map(({ name }) => name)).toEqual(["A", "B", "C", "D", OTHERS_LABEL]);
    expect(slices[4]).toEqual({ name: OTHERS_LABEL, count: 2, percent: 22, fill: "var(--chart-5)" });
    expect(slices.reduce((sum, { count }) => sum + count, 0)).toBe(9);
  });

  it("con exactamente 6 categorías agrupa las 2 últimas en «Otros»", () => {
    const slices = mapDistribution(["A", "A", "B", "C", "D", "E", "F"]);
    expect(slices.map(({ name, count }) => [name, count])).toEqual([
      ["A", 2], ["B", 1], ["C", 1], ["D", 1], [OTHERS_LABEL, 2],
    ]);
  });

  it("sin coches no hay sectores", () => {
    expect(mapDistribution([])).toEqual([]);
  });
});

describe("dashboard-overview.mappers · tarjetas y recientes (AC-28)", () => {
  it("calcula total, altas del mes frente al anterior, valor del inventario y precio medio", () => {
    const rows = [
      row("2026-12-02T10:00:00Z", { price: 20000 }),
      row("2026-12-05T10:00:00Z", { price: 15000.5 }),
      row("2026-11-10T10:00:00Z", { price: 10000 }),
    ];
    const [vehicles, additions, inventory, average] = mapDashboardOverview(rows, [], NOW).stats;
    expect(vehicles).toEqual({ id: "vehicles", title: "Total de vehículos", value: "3", change: "Vehículos publicados" });
    expect(additions).toMatchObject({ id: "additions", value: "2", change: "1 más que el mes pasado" });
    expect(inventory).toMatchObject({ id: "inventory", value: formatCurrency(45000.5) });
    expect(average).toMatchObject({ id: "average", value: formatCurrency(15000) });
    expect(inventory.value).toMatch(/^45\.001\s€$/);
  });

  it("acepta el precio como texto (numeric de PostgREST)", () => {
    const overview = mapDashboardOverview(
      [row("2026-12-02T10:00:00Z", { price: "20000.00" }), row("2026-12-03T10:00:00Z", { price: "10000.50" })],
      [{ id: "c1", brand: "Seat", model: "Ibiza", year: 2020, price: "12500.00", condition: "KM0", created_at: "2026-12-03T10:00:00Z" }],
      NOW,
    );
    expect(overview.stats[2].value).toBe(formatCurrency(30000.5));
    expect(overview.stats[3].value).toBe(formatCurrency(15000.25));
    expect(overview.recentVehicles[0].price).toBe(formatCurrency(12500));
  });

  it("redacta las altas en menos o iguales al mes pasado", () => {
    const fewer = mapDashboardOverview([row("2026-11-10T10:00:00Z"), row("2026-11-11T10:00:00Z")], [], NOW);
    expect(fewer.stats[1]).toMatchObject({ value: "0", change: "2 menos que el mes pasado" });
    const same = mapDashboardOverview([row("2026-11-10T10:00:00Z"), row("2026-12-01T10:00:00Z")], [], NOW);
    expect(same.stats[1].change).toBe("Igual que el mes pasado");
  });

  it("sin coches devuelve ceros, precio medio 0 y listas vacías, sin errores", () => {
    const overview = mapDashboardOverview([], [], NOW);
    expect(overview.stats.map(({ value }) => value)).toEqual(["0", "0", formatCurrency(0), formatCurrency(0)]);
    expect(overview.monthlyAdditions.every(({ count }) => count === 0)).toBe(true);
    expect(overview.bodyTypes).toEqual([]);
    expect(overview.fuels).toEqual([]);
    expect(overview.recentVehicles).toEqual([]);
  });

  it("formatea los recientes: precio en euros y fecha es-ES en Europe/Madrid", () => {
    const recent: OverviewRecentRow = {
      id: "c1", brand: "Seat", model: "Ibiza", year: 2020, price: 12500, condition: "Seminuevo",
      created_at: "2026-12-31T23:30:00Z",
    };
    const [vehicle] = mapDashboardOverview([], [recent], NOW).recentVehicles;
    expect(vehicle).toEqual({
      id: "c1", brand: "Seat", model: "Ibiza", year: 2020, price: formatCurrency(12500), condition: "Seminuevo",
      addedAt: "2026-12-31T23:30:00Z", addedAtLabel: "1 ene 2027",
    });
  });

  it("pluraliza las etiquetas de los gráficos", () => {
    expect(vehiclesLabel(1)).toBe("1 vehículo");
    expect(vehiclesLabel(3)).toBe("3 vehículos");
  });
});
