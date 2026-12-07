import { describe, expect, it } from "vitest";
import { formatShareLabel, statusBadgeVariant } from "./dashboard-overview.format";

// T-12a · AC-28 (specs/001-lebauto.md): presentación de la portada del dashboard (insignia de estado y
// etiqueta de los sectores del gráfico de distribución).
describe("dashboard-overview.format (AC-28)", () => {
  it("asigna la variante de la insignia según el estado del vehículo", () => {
    expect(statusBadgeVariant("Disponible")).toBe("default");
    expect(statusBadgeVariant("Vendido")).toBe("destructive");
    expect(statusBadgeVariant("Reservado")).toBe("secondary");
  });

  it("formatea la etiqueta del sector con el porcentaje redondeado", () => {
    expect(formatShareLabel("SUV", 0.45)).toBe("SUV 45%");
    expect(formatShareLabel("Cabrio", 0.154)).toBe("Cabrio 15%");
    expect(formatShareLabel("Otros", undefined)).toBe("Otros 0%");
  });
});
