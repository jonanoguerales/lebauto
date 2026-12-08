import { beforeEach, describe, expect, it, vi } from "vitest";

// T-15c1a · AC-24 (borrar un vehículo) y AC-23 (dashboard protegido), specs/001-lebauto.md.
// D-12 (Zod en el servidor), D-13 (admin en cada mutación), D-16 (errores genéricos) y D-36 (invalidación).
const requireAdmin = vi.fn();
const updateTag = vi.fn();
const from = vi.fn();
const storage = { remove: vi.fn() };
const storageFrom = vi.fn(() => storage);

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: () => requireAdmin() }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("@/core/env.public", () => ({ getPublicEnv: () => ({ NEXT_PUBLIC_SUPABASE_URL: BASE }) }));
vi.mock("@/core/supabase/server", () => ({ createClient: async () => ({ from, storage: { from: storageFrom } }) }));

const BASE = "https://abc.supabase.co";
const { deleteCarAction } = await import("./dashboard-vehicles.actions");

const ID = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
const OTHER = "9b2d4e61-1c3f-4a5b-8e7d-2f0a1b3c4d5e";
const ours = (path: string) => `${BASE}/storage/v1/object/public/car-images/${path}`;
const FAILED = { ok: false, error: "No se pudo eliminar el vehículo. Inténtalo de nuevo." };

// Query builder simulado: cada método encadena y cada `await` resuelve la siguiente respuesta de la cola.
function mockQueries(...responses: { data: unknown; error: unknown }[]) {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["delete", "select", "eq"]) builder[method] = vi.fn(() => builder);
  (builder as Record<string, unknown>).then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve(responses.shift()).then(resolve);
  from.mockReturnValue(builder);
  return builder;
}

const images = (...urls: string[]) => ({ data: urls.map((image_url) => ({ image_url })), error: null });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  requireAdmin.mockResolvedValue({ ok: true, user: { id: "admin" } });
  storage.remove.mockResolvedValue({ data: [], error: null });
});

describe("deleteCarAction · autorización y validación (AC-23, D-12, D-13)", () => {
  it.each([["unauthenticated"], ["forbidden"]])("sin admin (%s) no borra ni invalida", async (reason) => {
    requireAdmin.mockResolvedValue({ ok: false, reason });
    expect(await deleteCarAction(ID)).toEqual({ ok: false, error: "No tienes permiso para realizar esta acción." });
    expect(from).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it.each([["no uuid", "1"], ["no string", 42 as never]])("un id %s da el mensaje genérico", async (_, id) => {
    expect(await deleteCarAction(id)).toEqual(FAILED);
    expect(from).not.toHaveBeenCalled();
  });
});

describe("deleteCarAction · borrado (AC-24, D-16, D-36)", () => {
  it("borra solo la fila de cars (cascade), sus imágenes propias de Storage e invalida `cars`", async () => {
    const builder = mockQueries(
      images(ours(`cars/${ID}/sm70klna6a.webp`), ours(`cars/${OTHER}/abc.webp`), "/images/demo.jpg"),
      { data: [{ id: ID }], error: null },
    );
    expect(await deleteCarAction(ID)).toEqual({ ok: true, data: { id: ID } });
    expect(from.mock.calls.map(([table]) => table)).toEqual(["car_images", "cars"]);
    expect(builder.delete).toHaveBeenCalledTimes(1);
    expect(storageFrom).toHaveBeenCalledWith("car-images");
    expect(storage.remove).toHaveBeenCalledWith([`cars/${ID}/sm70klna6a.webp`]);
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it("sin imágenes propias no llama a Storage", async () => {
    mockQueries(images(), { data: [{ id: ID }], error: null });
    expect(await deleteCarAction(ID)).toEqual({ ok: true, data: { id: ID } });
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it("si falla Storage, el borrado se mantiene y solo se registra", async () => {
    mockQueries(images(ours(`cars/${ID}/abc.png`)), { data: [{ id: ID }], error: null });
    storage.remove.mockResolvedValue({ data: null, error: { message: "boom" } });
    expect(await deleteCarAction(ID)).toEqual({ ok: true, data: { id: ID } });
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it.each([
    ["falla la lectura de imágenes", [{ data: null, error: { code: "X", message: "secreto interno" } }]],
    ["falla el borrado", [images(), { data: null, error: { code: "X", message: "secreto interno" } }]],
    ["RLS no borra ninguna fila", [images(), { data: [], error: null }]],
  ])("si %s devuelve el mensaje genérico sin invalidar", async (_, responses) => {
    mockQueries(...responses);
    expect(await deleteCarAction(ID)).toEqual(FAILED);
    expect(storage.remove).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });
});
