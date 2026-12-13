import { isValidElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// T-17a · AC-23 / D-13 (specs/001-lebauto.md): un layout no impide que la página se ejecute, así que el container
// comprueba que el usuario es admin antes de consultar Supabase. Sin permisos no hay consulta ni datos al cliente.
const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  getDashboardCars: vi.fn(),
  getDashboardFeatures: vi.fn(),
}));

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("./api/dashboard-vehicles.api", () => ({ getDashboardCars: mocks.getDashboardCars, getDashboardFeatures: mocks.getDashboardFeatures }));
vi.mock("./dashboard-vehicles.component", () => ({ DashboardVehicles: () => null }));

const { DashboardVehiclesContainer } = await import("./dashboard-vehicles.container");

describe("DashboardVehiclesContainer (AC-23, D-13)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getDashboardCars.mockResolvedValue([{ id: "c1" }]);
    mocks.getDashboardFeatures.mockResolvedValue([{ id: "f1" }]);
  });

  it.each(["forbidden", "unauthenticated"] as const)("con %s devuelve null y no consulta datos", async (reason) => {
    mocks.requireAdmin.mockResolvedValue({ ok: false, reason });
    expect(await DashboardVehiclesContainer()).toBeNull();
    expect(mocks.getDashboardCars).not.toHaveBeenCalled();
    expect(mocks.getDashboardFeatures).not.toHaveBeenCalled();
  });

  it("un admin carga los datos y pinta el componente", async () => {
    mocks.requireAdmin.mockResolvedValue({ ok: true, user: { id: "u1" } });
    const element = await DashboardVehiclesContainer();
    expect(isValidElement(element)).toBe(true);
    expect(mocks.getDashboardCars).toHaveBeenCalledOnce();
    expect(mocks.getDashboardFeatures).toHaveBeenCalledOnce();
  });
});
