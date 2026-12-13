import { isValidElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// T-17a · AC-23 / D-13 (specs/001-lebauto.md): un layout no impide que la página se ejecute, así que el container
// comprueba que el usuario es admin antes de consultar Supabase. Sin permisos no hay consulta ni datos al cliente.
const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  getFeatures: vi.fn(),
}));

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("./api/dashboard-features.api", () => ({ getFeatures: mocks.getFeatures }));
vi.mock("./dashboard-features.component", () => ({ DashboardFeatures: () => null }));

const { DashboardFeaturesContainer } = await import("./dashboard-features.container");

describe("DashboardFeaturesContainer (AC-23, D-13)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getFeatures.mockResolvedValue([{ id: "f1", name: "x" }]);
  });

  it.each(["forbidden", "unauthenticated"] as const)("con %s devuelve null y no consulta datos", async (reason) => {
    mocks.requireAdmin.mockResolvedValue({ ok: false, reason });
    expect(await DashboardFeaturesContainer()).toBeNull();
    expect(mocks.getFeatures).not.toHaveBeenCalled();
  });

  it("un admin carga los datos y pinta el componente", async () => {
    mocks.requireAdmin.mockResolvedValue({ ok: true, user: { id: "u1" } });
    const element = await DashboardFeaturesContainer();
    expect(isValidElement(element)).toBe(true);
    expect(mocks.getFeatures).toHaveBeenCalledOnce();
  });
});
