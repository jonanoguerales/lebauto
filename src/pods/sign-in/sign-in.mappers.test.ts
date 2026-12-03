import { describe, expect, it } from "vitest";
import { toFormMessage } from "./sign-in.mappers";

// T-02a AC-2 · AC-22 (specs/001-lebauto.md): la página /sign-in lee sus searchParams tipados con PageProps y los convierte en un Message.
describe("toFormMessage (AC-22)", () => {
  it("devuelve el error que deja encodedRedirect", () => {
    expect(toFormMessage({ error: "Credenciales incorrectas" })).toEqual({ error: "Credenciales incorrectas" });
  });

  it("devuelve success y message", () => {
    expect(toFormMessage({ success: "Hecho" })).toEqual({ success: "Hecho" });
    expect(toFormMessage({ message: "Revisa tu correo" })).toEqual({ message: "Revisa tu correo" });
  });

  it("devuelve null sin mensaje o con valores repetidos", () => {
    expect(toFormMessage({})).toBeNull();
    expect(toFormMessage({ error: ["a", "b"] })).toBeNull();
    expect(toFormMessage({ otro: "x" })).toBeNull();
  });
});
