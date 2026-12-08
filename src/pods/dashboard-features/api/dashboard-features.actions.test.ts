import { beforeEach, describe, expect, it, vi } from "vitest";

// T-15a · AC-26 (CRUD de características) y AC-23 (dashboard protegido), specs/001-lebauto.md.
// D-12 (Zod en el servidor), D-13 (admin en cada mutación), D-16 (errores genéricos) y D-36 (invalidación).
const requireAdmin = vi.fn();
const updateTag = vi.fn();
const from = vi.fn();

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: () => requireAdmin() }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("@/core/supabase/server", () => ({ createClient: async () => ({ from }) }));

const { createFeatureAction, deleteFeatureAction, updateFeatureAction } = await import("./dashboard-features.actions");

const ID = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";

// Query builder de Supabase simulado: cada método encadena y el `await` final resuelve `response`.
function mockQuery(response: { data: unknown; error: unknown }) {
  const builder: Record<string, unknown> = {};
  for (const method of ["insert", "update", "delete", "select", "eq", "single"]) {
    builder[method] = vi.fn(() => builder);
  }
  builder.then = (resolve: (value: unknown) => unknown) => Promise.resolve(response).then(resolve);
  from.mockReturnValue(builder);
  return builder as Record<string, ReturnType<typeof vi.fn>>;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  requireAdmin.mockResolvedValue({ ok: true, user: { id: "admin" } });
});

describe("autorización (AC-23, D-13)", () => {
  it.each([["unauthenticated"], ["forbidden"]])("sin admin (%s) no escribe ni invalida", async (reason) => {
    requireAdmin.mockResolvedValue({ ok: false, reason });
    const results = [
      await createFeatureAction({ name: "ABS" }),
      await updateFeatureAction({ id: ID, name: "ABS" }),
      await deleteFeatureAction(ID),
    ];
    for (const result of results) {
      expect(result).toEqual({ ok: false, error: "No tienes permiso para realizar esta acción." });
    }
    expect(from).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("validación (AC-26, D-12)", () => {
  it("nombre vacío: error de validación sin escribir", async () => {
    expect(await createFeatureAction({ name: "   " })).toEqual({
      ok: false,
      error: "Escribe el nombre de la característica.",
    });
    expect(await updateFeatureAction({ id: ID, name: "" })).toEqual({
      ok: false,
      error: "Escribe el nombre de la característica.",
    });
    expect(from).not.toHaveBeenCalled();
  });

  it.each([
    ["una entrada que no es objeto", () => createFeatureAction(null as unknown as { name: string }), "No se pudo añadir la característica. Inténtalo de nuevo."],
    ["un name que no es texto", () => createFeatureAction({ name: 42 } as unknown as { name: string }), "No se pudo añadir la característica. Inténtalo de nuevo."],
    ["un id que no es uuid al editar", () => updateFeatureAction({ id: "1", name: "ABS" }), "No se pudo actualizar la característica. Inténtalo de nuevo."],
  ])("%s: mensaje genérico en español, no el de Zod", async (_, run, message) => {
    expect(await run()).toEqual({ ok: false, error: message });
    expect(from).not.toHaveBeenCalled();
  });

  it("id que no es uuid: mensaje genérico sin escribir", async () => {
    expect(await deleteFeatureAction("1; drop table")).toEqual({
      ok: false,
      error: "No se pudo eliminar la característica. Inténtalo de nuevo.",
    });
    expect(from).not.toHaveBeenCalled();
  });
});

describe("escritura e invalidación (AC-26, D-36)", () => {
  it("crea con el nombre recortado e invalida la etiqueta features", async () => {
    const query = mockQuery({ data: { id: ID, name: "ABS" }, error: null });
    expect(await createFeatureAction({ name: "  ABS " })).toEqual({ ok: true, data: { id: ID, name: "ABS" } });
    expect(from).toHaveBeenCalledWith("features");
    expect(query.insert).toHaveBeenCalledWith({ name: "ABS" });
    expect(updateTag).toHaveBeenCalledWith("features");
  });

  it("actualiza por id e invalida", async () => {
    const query = mockQuery({ data: { id: ID, name: "ESP" }, error: null });
    expect(await updateFeatureAction({ id: ID, name: "ESP" })).toEqual({ ok: true, data: { id: ID, name: "ESP" } });
    expect(query.update).toHaveBeenCalledWith({ name: "ESP" });
    expect(query.eq).toHaveBeenCalledWith("id", ID);
    expect(updateTag).toHaveBeenCalledWith("features");
  });

  it("elimina por id e invalida", async () => {
    mockQuery({ data: [{ id: ID }], error: null });
    expect(await deleteFeatureAction(ID)).toEqual({ ok: true, data: { id: ID } });
    expect(updateTag).toHaveBeenCalledWith("features");
  });

  it("borrado sin filas (RLS o id inexistente): mensaje genérico y sin invalidar", async () => {
    mockQuery({ data: [], error: null });
    expect(await deleteFeatureAction(ID)).toEqual({
      ok: false,
      error: "No se pudo eliminar la característica. Inténtalo de nuevo.",
    });
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("errores de base de datos (D-16)", () => {
  const dbError = { code: "23505", message: 'duplicate key value violates unique constraint "features_name_key"' };

  it.each([
    ["crear", () => createFeatureAction({ name: "ABS" }), "No se pudo añadir la característica. Inténtalo de nuevo."],
    ["editar", () => updateFeatureAction({ id: ID, name: "ABS" }), "No se pudo actualizar la característica. Inténtalo de nuevo."],
    ["eliminar", () => deleteFeatureAction(ID), "No se pudo eliminar la característica. Inténtalo de nuevo."],
  ])("al %s devuelve el mensaje genérico, sin el error interno", async (_, run, message) => {
    mockQuery({ data: null, error: dbError });
    const result = await run();
    expect(result).toEqual({ ok: false, error: message });
    expect(JSON.stringify(result)).not.toContain("duplicate key");
    expect(updateTag).not.toHaveBeenCalled();
  });
});
