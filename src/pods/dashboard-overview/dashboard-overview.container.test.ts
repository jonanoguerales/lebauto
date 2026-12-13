import { isValidElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// T-17a · AC-23 / D-13 (specs/001-lebauto.md): un layout no impide que la página se ejecute, así que el container
// comprueba que el usuario es admin antes de consultar Supabase. Sin permisos no hay consulta ni datos al cliente.
const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  getDashboardOverview: vi.fn(),
}));

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("./api/dashboard-overview.api", () => ({ getDashboardOverview: mocks.getDashboardOverview }));
vi.mock("./dashboard-overview.component", () => ({ DashboardOverview: () => null }));

const { DashboardOverviewContainer } = await import("./dashboard-overview.container");

describe("DashboardOverviewContainer (AC-23, D-13)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getDashboardOverview.mockResolvedValue({ totals: 1 });
  });

  it.each(["forbidden", "unauthenticated"] as const)("con %s devuelve null y no consulta datos", async (reason) => {
    mocks.requireAdmin.mockResolvedValue({ ok: false, reason });
    expect(await DashboardOverviewContainer()).toBeNull();
    expect(mocks.getDashboardOverview).not.toHaveBeenCalled();
  });

  it("un admin carga los datos y pinta el componente", async () => {
    mocks.requireAdmin.mockResolvedValue({ ok: true, user: { id: "u1" } });
    const element = await DashboardOverviewContainer();
    expect(isValidElement(element)).toBe(true);
    expect(mocks.getDashboardOverview).toHaveBeenCalledOnce();
  });
});
