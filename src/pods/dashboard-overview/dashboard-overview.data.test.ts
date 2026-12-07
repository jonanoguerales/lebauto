import { describe, expect, it } from "vitest";
import { sampleOverview } from "./dashboard-overview.data";

// T-12a · AC-28 (specs/001-lebauto.md): hasta T-16 la portada del dashboard usa datos de ejemplo; se comprueba
// que cumplen la forma del DashboardOverviewVm que luego devolverá la consulta real.
describe("dashboard-overview.data (AC-28)", () => {
  it("tiene 4 indicadores con id único y textos no vacíos", () => {
    const { stats } = sampleOverview;
    expect(stats).toHaveLength(4);
    expect(new Set(stats.map((stat) => stat.id)).size).toBe(stats.length);
    for (const stat of stats) {
      expect(stat.title.trim()).not.toBe("");
      expect(stat.value.trim()).not.toBe("");
      expect(stat.icon).toBeDefined();
    }
  });

  it("tiene las ventas de los 12 meses con valores no negativos", () => {
    expect(sampleOverview.monthlySales).toHaveLength(12);
    for (const { ventas } of sampleOverview.monthlySales) expect(ventas).toBeGreaterThanOrEqual(0);
  });

  it("reparte los tipos de vehículo con colores del tema", () => {
    for (const type of sampleOverview.vehicleTypes) {
      expect(type.value).toBeGreaterThan(0);
      expect(type.color).toMatch(/^var\(--chart-[1-5]\)$/);
    }
  });

  it("lista 5 vehículos recientes con id único, precio positivo y fecha ISO", () => {
    const { recentVehicles } = sampleOverview;
    expect(recentVehicles).toHaveLength(5);
    expect(new Set(recentVehicles.map((vehicle) => vehicle.id)).size).toBe(recentVehicles.length);
    for (const vehicle of recentVehicles) {
      expect(vehicle.price).toBeGreaterThan(0);
      expect(vehicle.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
