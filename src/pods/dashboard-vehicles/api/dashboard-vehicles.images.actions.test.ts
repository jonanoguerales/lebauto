import { beforeEach, describe, expect, it, vi } from "vitest";

// T-15c2a · AC-24 (imágenes de un vehículo) y AC-23 (dashboard protegido), specs/001-lebauto.md.
// D-12 (Zod y solo rutas propias), D-13 (admin), D-16 (errores genéricos) y D-36 (invalidación).
const requireAdmin = vi.fn();
const updateTag = vi.fn();
const updateCarDocument = vi.fn();
const from = vi.fn();
const storage = { remove: vi.fn(), createSignedUploadUrl: vi.fn(), getPublicUrl: vi.fn() };
const storageFrom = vi.fn(() => storage);

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: () => requireAdmin() }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("@/core/env.public", () => ({ getPublicEnv: () => ({ NEXT_PUBLIC_SUPABASE_URL: BASE }) }));
vi.mock("@/utils/carDocuments", () => ({ updateCarDocument: (car: unknown) => updateCarDocument(car) }));
vi.mock("@/core/supabase/server", () => ({ createClient: async () => ({ from, storage: { from: storageFrom } }) }));

const BASE = "https://abc.supabase.co";
const { createCarImageUploadAction, saveCarImagesAction } = await import("./dashboard-vehicles.images.actions");

const ID = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
const OTHER = "9b2d4e61-1c3f-4a5b-8e7d-2f0a1b3c4d5e";
const FILE = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const ours = (path: string) => `${BASE}/storage/v1/object/public/car-images/${path}`;
const OLD = ours(`cars/${ID}/sm70klna6a.webp`);
const KEEP = "/images/demo.jpg";
const NEW = ours(`cars/${ID}/${FILE}.png`);
const FAILED = { ok: false, error: "No se pudieron actualizar las imágenes. Inténtalo de nuevo." };
const FORBIDDEN = { ok: false, error: "No tienes permiso para realizar esta acción." };

// Query builder simulado: cada método encadena y cada `await` resuelve la siguiente respuesta de la cola.
function mockQueries(...responses: { data: unknown; error: unknown }[]) {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["insert", "delete", "select", "eq", "in", "order", "maybeSingle", "overrideTypes"]) {
    builder[method] = vi.fn(() => builder);
  }
  (builder as Record<string, unknown>).then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve(responses.shift()).then(resolve);
  from.mockReturnValue(builder);
  return builder;
}

const existing = { data: [
  { image_url: KEEP, created_at: "2026-01-01T00:00:00.000Z" },
  { image_url: OLD, created_at: "2030-01-01T00:00:00.000Z" },
], error: null };
const carRow = (images: string[]) => ({ data: {
  id: ID, brand: "Seat", model: "Ibiza", variant: null, condition: "Seminuevo", price: 9000, location: null, year: 2020,
  mileage: 1, body_type: "", fuel: "Gasolina", transmission: "", environmental_tag: "", drivetrain: null, power: null,
  engine_displacement: null, color: "Rojo", doors: 5, seats: 5, electric_range: null, battery_capacity: null,
  charging_time: null, fast_charge: false, charging_port: null, iva_deductible: false, monthly_price: null,
  finance_price: null, description: null, slug: "s", car_images: images.map((image_url) => ({ image_url })), car_features: [],
}, error: null });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  requireAdmin.mockResolvedValue({ ok: true, user: { id: "admin" } });
  storage.remove.mockResolvedValue({ data: [], error: null });
  updateCarDocument.mockResolvedValue({ success: true, message: "" });
});

describe("createCarImageUploadAction (AC-24, D-12, D-13)", () => {
  it("sin admin no firma nada", async () => {
    requireAdmin.mockResolvedValue({ ok: false, reason: "unauthenticated" });
    expect(await createCarImageUploadAction({ carId: ID, contentType: "image/png", size: 1 })).toEqual(FORBIDDEN);
    expect(storageFrom).not.toHaveBeenCalled();
  });

  it("firma `cars/<carId>/<uuid>.<ext>` y devuelve token y URL pública", async () => {
    storage.createSignedUploadUrl.mockImplementation(async (path: string) => ({ data: { path, token: "t" }, error: null }));
    storage.getPublicUrl.mockImplementation((path: string) => ({ data: { publicUrl: ours(path) } }));
    const result = await createCarImageUploadAction({ carId: ID.toUpperCase(), contentType: "image/jpeg", size: 1000 });
    const path = storage.createSignedUploadUrl.mock.calls[0][0] as string;
    expect(path).toMatch(new RegExp(`^cars/${ID}/[0-9a-f-]{36}\\.jpg$`));
    expect(result).toEqual({ ok: true, data: { path, token: "t", publicUrl: ours(path) } });
  });

  it("tipo o tamaño no válidos dan su mensaje; un carId no válido, el genérico", async () => {
    expect(await createCarImageUploadAction({ carId: ID, contentType: "image/gif", size: 1 })).toEqual({
      ok: false, error: "La imagen debe ser JPG, PNG, WebP o AVIF.",
    });
    expect(await createCarImageUploadAction({ carId: "x", contentType: "image/png", size: 1 })).toEqual({
      ok: false, error: "No se pudo subir la imagen.",
    });
    expect(storageFrom).not.toHaveBeenCalled();
  });
});

describe("saveCarImagesAction (AC-24, D-12, D-13, D-16, D-36)", () => {
  it("sin admin no lee ni escribe", async () => {
    requireAdmin.mockResolvedValue({ ok: false, reason: "forbidden" });
    expect(await saveCarImagesAction({ carId: ID, images: [] })).toEqual(FORBIDDEN);
    expect(from).not.toHaveBeenCalled();
  });

  it.each([
    ["carId no válido", { carId: "1", images: [] }],
    ["imágenes repetidas", { carId: ID, images: [NEW, NEW] }],
  ])("%s: mensaje genérico sin tocar la base", async (_, input) => {
    expect(await saveCarImagesAction(input)).toEqual(FAILED);
    expect(from).not.toHaveBeenCalled();
  });

  it.each([
    ["de otro coche", ours(`cars/${OTHER}/${FILE}.png`)],
    ["de la carpeta temp", ours(`cars/temp-1/${FILE}.png`)],
    ["externa", "https://evil.example/a.png"],
    ["con el formato antiguo y que no tenía", ours(`cars/${ID}/abc.webp`)],
  ])("rechaza una imagen nueva %s sin escribir", async (_, url) => {
    const builder = mockQueries(existing);
    expect(await saveCarImagesAction({ carId: ID, images: [KEEP, url] })).toEqual(FAILED);
    expect(builder.insert).not.toHaveBeenCalled();
    expect(builder.delete).not.toHaveBeenCalled();
  });

  it("inserta solo las nuevas al final, borra las quitadas y sus ficheros propios, y cierra con documento y tag", async () => {
    const builder = mockQueries(existing, { data: null, error: null }, { data: null, error: null }, carRow([KEEP, NEW]));
    const result = await saveCarImagesAction({ carId: ID, images: [KEEP, NEW] });
    expect(builder.insert).toHaveBeenCalledWith([
      // Después de la última existente (2030), aunque el reloj del servidor vaya por detrás.
      { car_id: ID, image_url: NEW, created_at: "2030-01-01T00:00:00.001Z" },
    ]);
    expect(builder.in).toHaveBeenCalledWith("image_url", [OLD]);
    expect(storage.remove).toHaveBeenCalledWith([`cars/${ID}/sm70klna6a.webp`]);
    expect(result).toMatchObject({ ok: true, data: { id: ID, images: [KEEP, NEW] } });
    expect(updateCarDocument).toHaveBeenCalledWith(expect.objectContaining({ id: ID, images: [KEEP, NEW] }));
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it("varias nuevas llevan created_at creciente en el orden de la lista", async () => {
    const second = ours(`cars/${ID}/1b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e.webp`);
    const builder = mockQueries({ data: [], error: null }, { data: null, error: null }, carRow([NEW, second]));
    await saveCarImagesAction({ carId: ID, images: [NEW, second] });
    const [rows] = builder.insert.mock.calls[0] as [{ image_url: string; created_at: string }[]];
    expect(rows.map((r) => r.image_url)).toEqual([NEW, second]);
    expect(Date.parse(rows[1].created_at) - Date.parse(rows[0].created_at)).toBe(1);
  });

  it("al quitar una imagen que no es nuestra no borra nada de Storage", async () => {
    mockQueries(existing, { data: null, error: null }, carRow([OLD]));
    expect(await saveCarImagesAction({ carId: ID, images: [OLD] })).toMatchObject({ ok: true });
    expect(storage.remove).not.toHaveBeenCalled();
  });

  it("si falla Storage, el guardado se mantiene y solo se registra", async () => {
    mockQueries(existing, { data: null, error: null }, carRow([KEEP]));
    storage.remove.mockResolvedValue({ data: null, error: { message: "boom" } });
    expect(await saveCarImagesAction({ carId: ID, images: [KEEP] })).toMatchObject({ ok: true });
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it.each([
    ["falla la lectura", [{ data: null, error: { code: "X", message: "secreto" } }]],
    ["falla la inserción", [existing, { data: null, error: { code: "X", message: "secreto" } }]],
  ])("si %s: mensaje genérico, sin Storage, documento ni invalidación", async (_, responses) => {
    mockQueries(...responses);
    expect(await saveCarImagesAction({ carId: ID, images: [KEEP, NEW] })).toEqual(FAILED);
    expect(storage.remove).not.toHaveBeenCalled();
    expect(updateCarDocument).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("si falla el borrado tras insertar: mensaje genérico, pero invalida `cars` (D-36)", async () => {
    mockQueries(existing, { data: null, error: null }, { data: null, error: { code: "X", message: "secreto" } });
    expect(await saveCarImagesAction({ carId: ID, images: [KEEP, NEW] })).toEqual(FAILED);
    expect(storage.remove).not.toHaveBeenCalled();
    expect(updateCarDocument).not.toHaveBeenCalled();
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it("si falla la relectura tras guardar: mensaje genérico, pero invalida `cars` (D-36)", async () => {
    mockQueries(existing, { data: null, error: null }, { data: null, error: null }, { data: null, error: { code: "X", message: "secreto" } });
    expect(await saveCarImagesAction({ carId: ID, images: [KEEP, NEW] })).toEqual(FAILED);
    expect(updateCarDocument).not.toHaveBeenCalled();
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it("sin cambios y con la relectura fallida no invalida nada", async () => {
    mockQueries(existing, { data: null, error: { code: "X", message: "secreto" } });
    expect(await saveCarImagesAction({ carId: ID, images: [KEEP, OLD] })).toEqual(FAILED);
    expect(updateTag).not.toHaveBeenCalled();
  });
});
