import { describe, expect, it } from "vitest";
import { SIGN_IN_MESSAGES, toSignInErrorMessage } from "./sign-in.mappers";

// T-17b · AC-22 (specs/001-lebauto.md): cualquier fallo de signInWithPassword se traduce a un mensaje en español que
// no revela si el email existe.
describe("toSignInErrorMessage (AC-22)", () => {
  it("credenciales inválidas, email sin confirmar o usuario bloqueado dan el mismo mensaje", () => {
    for (const code of ["invalid_credentials", "email_not_confirmed", "user_banned", "user_not_found"]) {
      expect(toSignInErrorMessage({ status: 400, code })).toBe(SIGN_IN_MESSAGES.credentials);
    }
    expect(toSignInErrorMessage({ status: 422 })).toBe(SIGN_IN_MESSAGES.credentials);
  });

  it("sin error pero sin sesión da el mensaje de credenciales", () => {
    expect(toSignInErrorMessage(null)).toBe(SIGN_IN_MESSAGES.credentials);
  });

  it("el límite de peticiones tiene su propio mensaje", () => {
    expect(toSignInErrorMessage({ status: 429, code: "over_request_rate_limit" })).toBe(SIGN_IN_MESSAGES.rateLimited);
    expect(toSignInErrorMessage({ code: "over_request_rate_limit" })).toBe(SIGN_IN_MESSAGES.rateLimited);
  });

  it("servicio caído o sin red no culpa a la contraseña", () => {
    expect(toSignInErrorMessage({ status: 500, code: "unexpected_failure" })).toBe(SIGN_IN_MESSAGES.unavailable);
    expect(toSignInErrorMessage({ status: 503 })).toBe(SIGN_IN_MESSAGES.unavailable);
    expect(toSignInErrorMessage({ status: 0 })).toBe(SIGN_IN_MESSAGES.unavailable);
    expect(toSignInErrorMessage({})).toBe(SIGN_IN_MESSAGES.unavailable);
  });
});
