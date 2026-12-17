import { isValidElement, type ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// T-17a · AC-23 / D-13 (specs/001-lebauto.md): el layout del dashboard comprueba en el servidor la sesión y que el
// usuario es admin. Sin sesión → /sign-in; con sesión sin permisos → «Acceso denegado» (sin marco ni children,
// sin redirigir: evita el bucle con el proxy); admin → marco del dashboard con la página.
const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/core/auth/sign-out", () => ({ signOut: vi.fn() }));
vi.mock("./components/Sidebar", () => ({ Sidebar: () => null }));

const { DashboardGate } = await import("./DashboardGate");
const { AccessDenied } = await import("./components/AccessDenied");
const { DashboardLayout } = await import("./DashboardLayout");

const page = "contenido de la página";

async function renderGate() {
  const element = await DashboardGate({ children: page });
  expect(isValidElement(element)).toBe(true);
  return element as ReactElement<{ children?: React.ReactNode }>;
}

describe("DashboardGate (AC-23, D-13)", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
    mocks.redirect.mockClear();
  });

  it("sin sesión redirige a /sign-in", async () => {
    mocks.requireAdmin.mockResolvedValue({ ok: false, reason: "unauthenticated" });
    await expect(DashboardGate({ children: page })).rejects.toThrow("NEXT_REDIRECT:/sign-in");
    expect(mocks.redirect).toHaveBeenCalledWith("/sign-in");
  });

  it("con sesión sin permisos muestra «Acceso denegado» sin la página ni redirigir", async () => {
    mocks.requireAdmin.mockResolvedValue({ ok: false, reason: "forbidden" });
    const element = await renderGate();
    expect(element.type).toBe(AccessDenied);
    expect(element.props.children).toBeUndefined();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("un admin ve el marco del dashboard con la página", async () => {
    mocks.requireAdmin.mockResolvedValue({ ok: true, user: { id: "u1" } });
    const element = await renderGate();
    expect(element.type).toBe(DashboardLayout);
    expect(element.props.children).toBe(page);
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  // T-17b · AC-29: el email del botón de cerrar sesión sale del usuario validado en el servidor, no del navegador.
  it("pasa al marco el email del admin validado en el servidor", async () => {
    mocks.requireAdmin.mockResolvedValue({ ok: true, user: { id: "u1", email: "admin@example.invalid" } });
    const element = (await renderGate()) as ReactElement<{ email?: string }>;
    expect(element.props.email).toBe("admin@example.invalid");
  });
});
