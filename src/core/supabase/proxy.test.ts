import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// T-17a · AC-22 / AC-23 (specs/001-lebauto.md): el proxy manda a /sign-in sin sesión y a /dashboard con sesión en
// /sign-in. Si @supabase/ssr refrescó la sesión (setAll), la redirección conserva las cookies nuevas y las
// cabeceras anti-caché; si no, el token refrescado se perdería.
type SetAll = (
  cookies: { name: string; value: string; options: Record<string, unknown> }[],
  headers: Record<string, string>,
) => void;

const mocks = vi.hoisted(() => ({ user: null as null | { id: string }, refresh: false }));

const refreshed = { name: "sb-test-auth-token", value: "nuevo-token", options: { path: "/", httpOnly: true } };
const cacheHeaders = { "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0", Expires: "0", Pragma: "no-cache" };

vi.mock("@/core/env.public", () => ({
  getPublicEnv: () => ({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-key",
  }),
}));
vi.mock("@supabase/ssr", () => ({
  createServerClient: (_url: string, _key: string, options: { cookies: { setAll: SetAll } }) => ({
    auth: {
      getUser: async () => {
        if (mocks.refresh) options.cookies.setAll([refreshed], cacheHeaders);
        return { data: { user: mocks.user } };
      },
    },
  }),
}));

const { updateSession } = await import("./proxy");

const request = (path: string) => new NextRequest(new URL(path, "http://localhost:3100"));

describe("updateSession (AC-22, AC-23)", () => {
  beforeEach(() => {
    mocks.user = null;
    mocks.refresh = false;
  });

  it("sin sesión en /dashboard redirige a /sign-in", async () => {
    const response = await updateSession(request("/dashboard/vehiculos"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3100/sign-in");
  });

  it("la redirección a /sign-in conserva las cookies y cabeceras que escribió setAll", async () => {
    mocks.refresh = true;
    const response = await updateSession(request("/dashboard"));
    expect(response.headers.get("location")).toBe("http://localhost:3100/sign-in");
    expect(response.cookies.get(refreshed.name)).toMatchObject({ value: "nuevo-token", path: "/", httpOnly: true });
    expect(response.headers.get("cache-control")).toBe(cacheHeaders["Cache-Control"]);
    expect(response.headers.get("expires")).toBe("0");
    expect(response.headers.get("pragma")).toBe("no-cache");
  });

  it("con sesión en /sign-in redirige a /dashboard conservando la sesión refrescada", async () => {
    mocks.user = { id: "u1" };
    mocks.refresh = true;
    const response = await updateSession(request("/sign-in"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3100/dashboard");
    expect(response.cookies.get(refreshed.name)?.value).toBe("nuevo-token");
    expect(response.headers.get("cache-control")).toBe(cacheHeaders["Cache-Control"]);
  });

  it("con sesión en /dashboard deja pasar la petición con las cookies refrescadas", async () => {
    mocks.user = { id: "u1" };
    mocks.refresh = true;
    const response = await updateSession(request("/dashboard"));
    expect(response.headers.get("location")).toBeNull();
    expect(response.cookies.get(refreshed.name)?.value).toBe("nuevo-token");
  });
});
