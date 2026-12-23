import { describe, expect, it, vi } from "vitest";
import { withActionFailure } from "./action-failure";

// T-22f2 · AC-17, AC-18 (specs/001-lebauto.md): si la llamada a la Server Action falla (red cortada, 500), el
// formulario recibe un estado de error en vez de lanzar y desmontar la página.
type State = { status: string; email?: string };
const idle: State = { status: "idle" };
const formData = new FormData();
formData.set("email", "ana@example.com");
const onFailure = (data: FormData): State => ({ status: "error", email: String(data.get("email")) });

describe("withActionFailure (AC-17, AC-18)", () => {
  it("devuelve el estado de la acción cuando responde, y le pasa sus argumentos", async () => {
    const action = vi.fn(async () => ({ status: "success" }));
    expect(await withActionFailure<State>(action, onFailure)(idle, formData)).toEqual({ status: "success" });
    expect(action).toHaveBeenCalledWith(idle, formData);
  });

  it.each([
    ["red cortada", new TypeError("Failed to fetch")],
    ["respuesta 500", new Error("An unexpected response was received from the server.")],
  ])("con %s devuelve el estado de fallo con lo que se envió", async (_name, error) => {
    const action = async () => Promise.reject(error);
    expect(await withActionFailure<State>(action, onFailure)(idle, formData)).toEqual({
      status: "error",
      email: "ana@example.com",
    });
  });

  it.each(["NEXT_REDIRECT;replace;/dashboard;307;", "NEXT_HTTP_ERROR_FALLBACK;404"])(
    "deja pasar los errores de control de Next (%s)",
    async (digest) => {
      const error = Object.assign(new Error("control"), { digest });
      await expect(withActionFailure<State>(async () => Promise.reject(error), onFailure)(idle, formData)).rejects.toBe(error);
    },
  );
});
