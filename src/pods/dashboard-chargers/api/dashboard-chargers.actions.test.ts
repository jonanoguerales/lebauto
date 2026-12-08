import { beforeEach, describe, expect, it, vi } from "vitest";

// T-15b · AC-25 (CRUD de cargadores) y AC-23 (dashboard protegido), specs/001-lebauto.md.
// D-12 (Zod en el servidor), D-13 (admin en cada mutación), D-16 (errores genéricos) y D-36 (invalidación).
const requireAdmin = vi.fn();
const updateTag = vi.fn();
const from = vi.fn();
const storage = { remove: vi.fn(), createSignedUploadUrl: vi.fn(), getPublicUrl: vi.fn() };
const storageFrom = vi.fn(() => storage);

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: () => requireAdmin() }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("@/core/env.public", () => ({ getPublicEnv: () => ({ NEXT_PUBLIC_SUPABASE_URL: BASE }) }));
vi.mock("@/core/supabase/server", () => ({ createClient: async () => ({ from, storage: { from: storageFrom } }) }));

const BASE = "https://abc.supabase.co";
const { createChargerAction, updateChargerAction, deleteChargerAction, createChargerImageUploadAction } = await import(
  "./dashboard-chargers.actions"
);

const ID = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
const OTHER = "9b2d4e61-1c3f-4a5b-8e7d-2f0a1b3c4d5e";
const F1 = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const F2 = "1b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e";
const ours = (path: string) => `${BASE}/storage/v1/object/public/car-images/${path}`;
const values = { name: "Wallbox Pro", power_kw: 7.4, connector_type: "Tipo 2", price_eur: 699, category: "home" as const };
const MESSAGES = {
  forbidden: "No tienes permiso para realizar esta acción.",
  create: "No se pudo crear el cargador.",
  update: "No se pudo actualizar el cargador.",
  delete: "No se pudo eliminar el cargador. Inténtalo de nuevo.",
  upload: "No se pudo subir la nueva imagen.",
};

// Query builder de Supabase simulado: cada método encadena y el `await` resuelve la siguiente respuesta de la cola.
function mockQueries(...responses: { data: unknown; error: unknown }[]) {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["insert", "update", "delete", "select", "eq", "single", "maybeSingle"]) {
    builder[method] = vi.fn(() => builder);
  }
  (builder as Record<string, unknown>).then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve(responses.shift()).then(resolve);
  from.mockReturnValue(builder);
  return builder;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  requireAdmin.mockResolvedValue({ ok: true, user: { id: "admin" } });
  storage.remove.mockResolvedValue({ data: [], error: null });
});

describe("autorización (AC-23, D-13)", () => {
  it.each([["unauthenticated"], ["forbidden"]])("sin admin (%s) no escribe, no firma ni invalida", async (reason) => {
    requireAdmin.mockResolvedValue({ ok: false, reason });
    const results = [
      await createChargerAction(values),
      await updateChargerAction({ ...values, id: ID }),
      await deleteChargerAction(ID),
      await createChargerImageUploadAction({ contentType: "image/png", size: 1000 }),
    ];
    for (const result of results) expect(result).toEqual({ ok: false, error: MESSAGES.forbidden });
    expect(from).not.toHaveBeenCalled();
    expect(storageFrom).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("validación (AC-25, D-12)", () => {
  it("un campo del formulario no válido devuelve su mensaje sin escribir", async () => {
    expect(await createChargerAction({ ...values, name: "ab" })).toEqual({
      ok: false,
      error: "El nombre debe tener al menos 3 caracteres.",
    });
    expect(from).not.toHaveBeenCalled();
  });

  it.each([
    ["una entrada que no es objeto", () => createChargerAction(null as never), MESSAGES.create],
    ["un id que no es uuid al editar", () => updateChargerAction({ ...values, id: "1" }), MESSAGES.update],
    ["un id que no es uuid al borrar", () => deleteChargerAction("1; drop table"), MESSAGES.delete],
    ["una imagen nueva que no es de nuestro Storage", () => createChargerAction({ ...values, image_url: "https://evil.example/a.png" }), MESSAGES.create],
    ["una imagen con un porcentaje mal formado (no lanza)", () => createChargerAction({ ...values, image_url: ours("chargers/a%E0.png") }), MESSAGES.create],
    ["al crear, una imagen de la carpeta de otro cargador", () => createChargerAction({ ...values, image_url: ours(`chargers/${OTHER}/${F1}.png`) }), MESSAGES.create],
    ["una vista previa local blob: (la rechaza el esquema)", () => createChargerAction({ ...values, image_url: "blob:http://localhost/1" }), "Debe ser una URL válida."],
  ])("%s: mensaje en español (genérico si no es del formulario), sin escribir", async (_, run, message) => {
    expect(await run()).toEqual({ ok: false, error: message });
    expect(from).not.toHaveBeenCalled();
  });
});

describe("escritura e invalidación (AC-25, D-36)", () => {
  it("crea con id y slug generados, opcionales vacíos a null, e invalida chargers", async () => {
    const query = mockQueries({ data: { id: ID, ...values }, error: null });
    const result = await createChargerAction({ ...values, brand: "", image_url: ours(`chargers/temp-1/${F1}.png`) });
    expect(result).toEqual({ ok: true, data: { id: ID, ...values } });
    expect(from).toHaveBeenCalledWith("chargers");
    const row = query.insert.mock.calls[0][0];
    expect(row).toMatchObject({ name: "Wallbox Pro", brand: null, description: null, image_url: ours(`chargers/temp-1/${F1}.png`) });
    expect(row.slug).toBe(`wallbox-pro-${row.id.slice(0, 8)}`);
    expect(updateTag).toHaveBeenCalledWith("chargers");
  });

  it("al editar con imagen nueva guarda y borra la anterior de Storage", async () => {
    const previous = ours(`chargers/${ID}/${F1}.png`);
    const next = ours(`chargers/${ID}/${F2}.png`);
    const query = mockQueries({ data: { image_url: previous }, error: null }, { data: { id: ID, image_url: next }, error: null });
    const result = await updateChargerAction({ ...values, id: ID, image_url: next });
    expect(result.ok).toBe(true);
    expect(query.eq).toHaveBeenCalledWith("id", ID);
    expect(storageFrom).toHaveBeenCalledWith("car-images");
    expect(storage.remove).toHaveBeenCalledWith([`chargers/${ID}/${F1}.png`]);
    expect(updateTag).toHaveBeenCalledWith("chargers");
  });

  it("al editar conservando una imagen de /public no toca Storage", async () => {
    mockQueries({ data: { image_url: "/cargadores/c1.png" }, error: null }, { data: { id: ID, image_url: "/cargadores/c1.png" }, error: null });
    expect((await updateChargerAction({ ...values, id: ID, image_url: "/cargadores/c1.png" })).ok).toBe(true);
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it.each([
    ["la carpeta de otro cargador", ours(`chargers/${OTHER}/${F1}.png`)],
    ["una subida temp-* (de un alta)", ours(`chargers/temp-1/${F1}.png`)],
    ["un porcentaje mal formado (no lanza)", ours(`chargers/${ID}/a%E0.png`)],
  ])("al editar rechaza cambiar a una imagen de %s, sin escribir", async (_, imageUrl) => {
    const query = mockQueries({ data: { image_url: null }, error: null });
    expect(await updateChargerAction({ ...values, id: ID, image_url: imageUrl })).toEqual({ ok: false, error: MESSAGES.update });
    expect(query.update).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("al editar rechaza cambiar a una imagen ajena", async () => {
    mockQueries({ data: { image_url: null }, error: null });
    expect(await updateChargerAction({ ...values, id: ID, image_url: "/cargadores/otro.png" })).toEqual({ ok: false, error: MESSAGES.update });
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("al eliminar borra la fila, su imagen de Storage e invalida", async () => {
    mockQueries({ data: [{ id: ID, image_url: ours(`chargers/${ID}/${F1}.png`) }], error: null });
    expect(await deleteChargerAction(ID)).toEqual({ ok: true, data: { id: ID } });
    expect(storage.remove).toHaveBeenCalledWith([`chargers/${ID}/${F1}.png`]);
    expect(updateTag).toHaveBeenCalledWith("chargers");
  });

  it("borrado sin filas (RLS o id inexistente): mensaje genérico, sin tocar Storage ni invalidar", async () => {
    mockQueries({ data: [], error: null });
    expect(await deleteChargerAction(ID)).toEqual({ ok: false, error: MESSAGES.delete });
    expect(storage.remove).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("errores de base de datos (D-16)", () => {
  const dbError = { code: "23514", message: 'new row for relation "chargers" violates check constraint "chargers_name_check"' };

  it.each([
    ["crear", () => createChargerAction(values), [{ data: null, error: dbError }], MESSAGES.create],
    ["editar", () => updateChargerAction({ ...values, id: ID }), [{ data: { image_url: null }, error: null }, { data: null, error: dbError }], MESSAGES.update],
    ["eliminar", () => deleteChargerAction(ID), [{ data: null, error: dbError }], MESSAGES.delete],
  ])("al %s devuelve el mensaje genérico, sin el error interno", async (_, run, responses, message) => {
    mockQueries(...responses);
    const result = await run();
    expect(result).toEqual({ ok: false, error: message });
    expect(JSON.stringify(result)).not.toContain("constraint");
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("subida firmada de la imagen (AC-25, D-12, D-13)", () => {
  it.each([
    [{ contentType: "image/svg+xml", size: 1000 }, "La imagen debe ser JPG, PNG, WebP o AVIF."],
    [{ contentType: "image/png", size: 6 * 1024 * 1024 }, "La imagen no puede superar los 5 MB."],
    [{ contentType: "image/png", size: "1000" as unknown as number }, MESSAGES.upload],
    [{ contentType: "image/png", size: 1000, chargerId: "../cars" }, MESSAGES.upload],
  ])("rechaza %o sin firmar", async (input, message) => {
    expect(await createChargerImageUploadAction(input)).toEqual({ ok: false, error: message });
    expect(storageFrom).not.toHaveBeenCalled();
  });

  it("firma chargers/<id>/<uuid>.<ext> y devuelve token y URL pública", async () => {
    storage.createSignedUploadUrl.mockImplementation(async (path: string) => ({ data: { path, token: "tok", signedUrl: "s" }, error: null }));
    storage.getPublicUrl.mockImplementation((path: string) => ({ data: { publicUrl: ours(path) } }));
    const result = await createChargerImageUploadAction({ contentType: "image/jpeg", size: 1000, chargerId: ID });
    const path = storage.createSignedUploadUrl.mock.calls[0][0];
    expect(path).toMatch(new RegExp(`^chargers/${ID}/[0-9a-f-]{36}\\.jpg$`));
    expect(result).toEqual({ ok: true, data: { path, token: "tok", publicUrl: ours(path) } });
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("sin cargador todavía usa la carpeta temp-<marca de tiempo>", async () => {
    storage.createSignedUploadUrl.mockImplementation(async (path: string) => ({ data: { path, token: "tok", signedUrl: "s" }, error: null }));
    storage.getPublicUrl.mockReturnValue({ data: { publicUrl: "u" } });
    await createChargerImageUploadAction({ contentType: "image/png", size: 1000 });
    expect(storage.createSignedUploadUrl.mock.calls[0][0]).toMatch(/^chargers\/temp-\d+\/[0-9a-f-]{36}\.png$/);
  });

  it("si Storage no firma, mensaje genérico", async () => {
    storage.createSignedUploadUrl.mockResolvedValue({ data: null, error: { message: "new row violates row-level security policy" } });
    const result = await createChargerImageUploadAction({ contentType: "image/png", size: 1000 });
    expect(result).toEqual({ ok: false, error: MESSAGES.upload });
  });
});
