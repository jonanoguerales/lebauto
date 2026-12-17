import { beforeEach, describe, expect, it, vi } from "vitest";

// T-17b · AC-22 / AC-29 (specs/001-lebauto.md): el cliente de servidor escribe las cookies de sesión con las opciones
// de @supabase/ssr: persistentes al iniciar sesión (maxAge) y borradas de verdad al cerrarla (maxAge: 0).
type SetAll = (cookies: { name: string; value: string; options: Record<string, unknown> }[]) => void;

const mocks = vi.hoisted(() => ({ set: vi.fn(), setAll: undefined as SetAll | undefined }));

vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [], set: mocks.set }) }));
vi.mock("@/core/env.public", () => ({
  getPublicEnv: () => ({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-key",
  }),
}));
vi.mock("@supabase/ssr", () => ({
  createServerClient: (_url: string, _key: string, options: { cookies: { setAll: SetAll } }) => {
    mocks.setAll = options.cookies.setAll;
    return {};
  },
}));

const { createClient } = await import("./server");

describe("createClient de servidor: cookies de sesión (AC-22, AC-29)", () => {
  beforeEach(async () => {
    mocks.set.mockReset();
    await createClient();
  });

  it("guarda la sesión con maxAge (persistente)", () => {
    const options = { path: "/", sameSite: "lax", httpOnly: false, maxAge: 34560000 };
    mocks.setAll?.([{ name: "sb-test-auth-token", value: "token", options }]);
    expect(mocks.set).toHaveBeenCalledWith("sb-test-auth-token", "token", options);
  });

  it("al cerrar sesión conserva maxAge: 0 para que el navegador borre la cookie", () => {
    const options = { path: "/", sameSite: "lax", httpOnly: false, maxAge: 0 };
    mocks.setAll?.([{ name: "sb-test-auth-token", value: "", options }]);
    expect(mocks.set).toHaveBeenCalledWith("sb-test-auth-token", "", expect.objectContaining({ maxAge: 0 }));
  });

  it("desde un Server Component (cookies de solo lectura) no lanza", () => {
    mocks.set.mockImplementation(() => {
      throw new Error("Cookies can only be modified in a Server Action or Route Handler.");
    });
    expect(() => mocks.setAll?.([{ name: "sb-test-auth-token", value: "token", options: {} }])).not.toThrow();
  });
});
