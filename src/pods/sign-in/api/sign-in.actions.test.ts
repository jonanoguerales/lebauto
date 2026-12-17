import { beforeEach, describe, expect, it, vi } from "vitest";
import { SIGN_IN_MESSAGES } from "../sign-in.mappers";
import { initialSignInState } from "../sign-in.schema";

// T-17b · AC-22 (specs/001-lebauto.md): login con el cliente de servidor común. Con éxito va a /dashboard; con
// error devuelve un mensaje en español que no revela si el email existe y registra solo el código técnico.
// Se simulan el cliente de core/supabase/server y redirect() (que lanza): ninguna llamada real a Supabase.
const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  createClient: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/core/supabase/server", () => ({ createClient: mocks.createClient }));

const { signInAction } = await import("./sign-in.actions");

const EMAIL = "nadie@example.invalid";

function form(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) formData.append(name, value);
  return formData;
}

describe("signInAction (AC-22)", () => {
  beforeEach(() => {
    mocks.signInWithPassword.mockReset();
    mocks.redirect.mockClear();
    mocks.createClient.mockReset().mockResolvedValue({ auth: { signInWithPassword: mocks.signInWithPassword } });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("con credenciales correctas redirige a /dashboard", async () => {
    mocks.signInWithPassword.mockResolvedValue({ data: { session: {} }, error: null });

    await expect(signInAction(initialSignInState, form({ email: ` ${EMAIL} `, password: "falsa" }))).rejects.toThrow(
      "NEXT_REDIRECT:/dashboard",
    );
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({ email: EMAIL, password: "falsa" });
  });

  it("con credenciales erróneas devuelve el mensaje genérico y conserva el email en el formulario", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: { name: "AuthApiError", status: 400, code: "invalid_credentials", message: "Invalid login credentials" },
    });

    const state = await signInAction(initialSignInState, form({ email: EMAIL, password: "falsa" }));

    expect(state).toEqual({ status: "error", message: SIGN_IN_MESSAGES.credentials, email: EMAIL });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("no filtra el error técnico: el log lleva el código y nunca el email ni el mensaje de Supabase", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: { name: "AuthApiError", status: 400, code: "email_not_confirmed", message: `Email ${EMAIL} not confirmed` },
    });

    const state = await signInAction(initialSignInState, form({ email: EMAIL, password: "falsa" }));

    expect(state).toMatchObject({ message: SIGN_IN_MESSAGES.credentials });
    expect(JSON.stringify(state)).not.toContain("not confirmed");
    expect(console.error).toHaveBeenCalledWith("Error al iniciar sesión:", "email_not_confirmed", 400);
    const logged = vi.mocked(console.error).mock.calls.flat().join(" ");
    expect(logged).not.toContain(EMAIL);
    expect(logged).not.toContain("not confirmed");
  });

  it("sin sesión ni error devuelve el mensaje genérico", async () => {
    mocks.signInWithPassword.mockResolvedValue({ data: { session: null }, error: null });

    const state = await signInAction(initialSignInState, form({ email: EMAIL, password: "falsa" }));

    expect(state).toMatchObject({ status: "error", message: SIGN_IN_MESSAGES.credentials });
  });

  it("con datos no válidos devuelve errores por campo en español sin llamar a Supabase", async () => {
    const state = await signInAction(initialSignInState, form({ email: "no-es-un-email", password: "" }));

    expect(state).toEqual({
      status: "error",
      email: "no-es-un-email",
      fieldErrors: {
        email: ["Introduce un email válido, por ejemplo nombre@dominio.es."],
        password: ["Introduce tu contraseña."],
      },
    });
    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it("sin campos en el FormData pide ambos datos", async () => {
    const state = await signInAction(initialSignInState, new FormData());

    expect(state).toEqual({
      status: "error",
      email: "",
      fieldErrors: { email: ["Introduce tu email."], password: ["Introduce tu contraseña."] },
    });
    expect(mocks.createClient).not.toHaveBeenCalled();
  });
});
