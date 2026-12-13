import { beforeEach, describe, expect, it, vi } from "vitest";

// T-17a · AC-29 (specs/001-lebauto.md): cerrar sesión desde el dashboard (o desde «Acceso denegado») revoca la
// sesión con el cliente de servidor y vuelve a /sign-in, también si Supabase devuelve error.
const mocks = vi.hoisted(() => ({
  signOut: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/core/supabase/server", () => ({
  createClient: async () => ({ auth: { signOut: mocks.signOut } }),
}));

const { signOut } = await import("./sign-out");

describe("signOut (AC-29)", () => {
  beforeEach(() => {
    mocks.signOut.mockReset();
    mocks.redirect.mockClear();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("cierra la sesión en Supabase y redirige a /sign-in", async () => {
    mocks.signOut.mockResolvedValue({ error: null });
    await expect(signOut()).rejects.toThrow("NEXT_REDIRECT:/sign-in");
    expect(mocks.signOut).toHaveBeenCalledOnce();
    expect(console.error).not.toHaveBeenCalled();
  });

  it("si Supabase falla registra el código (sin datos personales) y redirige igualmente", async () => {
    mocks.signOut.mockResolvedValue({ error: { code: "unexpected_failure", name: "AuthApiError" } });
    await expect(signOut()).rejects.toThrow("NEXT_REDIRECT:/sign-in");
    expect(console.error).toHaveBeenCalledWith("Error al cerrar sesión:", "unexpected_failure");
  });
});
