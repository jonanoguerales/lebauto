import { beforeEach, describe, expect, it, vi } from "vitest";

// T-11c · AC-22 (specs/001-lebauto.md): con credenciales correctas la acción va a /dashboard; con error vuelve a
// /sign-in con ?error=… en la URL. Se simulan el cliente de @supabase/ssr, las cookies y redirect() (que lanza).
const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  cookieSet: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  setAll: undefined as
    | undefined
    | ((cookies: { name: string; value: string; options: Record<string, unknown> }[]) => void),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => [], set: mocks.cookieSet }),
}));
vi.mock("@/core/env.public", () => ({
  getPublicEnv: () => ({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-key",
  }),
}));
vi.mock("@supabase/ssr", () => ({
  createServerClient: (_url: string, _key: string, options: { cookies: { setAll: typeof mocks.setAll } }) => {
    mocks.setAll = options.cookies.setAll;
    return { auth: { signInWithPassword: mocks.signInWithPassword } };
  },
}));

const { signInAction } = await import("./sign-in.actions");

function credentials(email = "nadie@example.invalid", password = "falsa") {
  const formData = new FormData();
  formData.append("email", email);
  formData.append("password", password);
  return formData;
}

describe("signInAction (AC-22)", () => {
  beforeEach(() => {
    mocks.signInWithPassword.mockReset();
    mocks.cookieSet.mockReset();
    mocks.redirect.mockClear();
  });

  it("con credenciales correctas redirige a /dashboard", async () => {
    mocks.signInWithPassword.mockResolvedValue({ data: { session: {} }, error: null });

    await expect(signInAction(credentials())).rejects.toThrow("NEXT_REDIRECT:/dashboard");
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: "nadie@example.invalid",
      password: "falsa",
    });
  });

  it("con error vuelve a /sign-in con el mensaje codificado", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: { message: "Invalid login credentials" },
    });

    await expect(signInAction(credentials())).rejects.toThrow(
      "NEXT_REDIRECT:/sign-in?error=Invalid%20login%20credentials",
    );
  });

  it("sin sesión ni error vuelve a /sign-in con el mensaje genérico", async () => {
    mocks.signInWithPassword.mockResolvedValue({ data: { session: null }, error: null });

    await expect(signInAction(credentials())).rejects.toThrow(
      `NEXT_REDIRECT:/sign-in?error=${encodeURIComponent("Error en la autenticación")}`,
    );
  });

  it("guarda las cookies con sus opciones completas (persistentes)", async () => {
    mocks.signInWithPassword.mockResolvedValue({ data: { session: {} }, error: null });
    await expect(signInAction(credentials())).rejects.toThrow();

    const options = { maxAge: 400, expires: new Date(0), path: "/" };
    mocks.setAll?.([{ name: "sb-token", value: "v", options }]);
    expect(mocks.cookieSet).toHaveBeenCalledWith("sb-token", "v", options);
  });
});
