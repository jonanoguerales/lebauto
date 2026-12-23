import { beforeEach, describe, expect, it, vi } from "vitest";

// T-15c1a/b · AC-24 (CRUD de vehículos y documento del chatbot) y AC-23 (dashboard protegido), specs/001-lebauto.md.
// D-12 (Zod en el servidor), D-13 (admin en cada mutación), D-16 (errores genéricos) y D-36 (invalidación).
const requireAdmin = vi.fn();
const updateTag = vi.fn();
const from = vi.fn();
const storage = { remove: vi.fn() };
const storageFrom = vi.fn(() => storage);
const updateCarDocument = vi.fn();

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: () => requireAdmin() }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("@/core/env.public", () => ({ getPublicEnv: () => ({ NEXT_PUBLIC_SUPABASE_URL: BASE }) }));
vi.mock("@/utils/carDocuments", () => ({ updateCarDocument: (car: unknown) => updateCarDocument(car) }));
vi.mock("@/core/supabase/server", () => ({ createClient: async () => ({ from, storage: { from: storageFrom } }) }));

const BASE = "https://abc.supabase.co";
const { createCarAction, updateCarAction, deleteCarAction } = await import(
  "./dashboard-vehicles.actions"
);

const ID = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
const OTHER = "9b2d4e61-1c3f-4a5b-8e7d-2f0a1b3c4d5e";
const ours = (path: string) => `${BASE}/storage/v1/object/public/car-images/${path}`;
const FAILED = { ok: false, error: "No se pudo eliminar el vehículo. Inténtalo de nuevo." };

// Query builder simulado: cada método encadena y cada `await` resuelve la siguiente respuesta de la cola.
function mockQueries(...responses: { data: unknown; error: unknown }[]) {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["insert", "update", "delete", "select", "eq", "order", "single", "maybeSingle", "overrideTypes"]) {
    builder[method] = vi.fn(() => builder);
  }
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
  updateCarDocument.mockResolvedValue({ success: true, message: "" });
});

const values = { brand: "Seat", model: "Ibiza", condition: "Seminuevo", price: 9000, year: 2020, mileage: 30000,
  fuel: "Gasolina", color: "Rojo", doors: 5, seats: 5, variant: "", power: 95 };
const row = (id: string) => ({ id, brand: "Seat", model: "Ibiza", variant: null, condition: "Seminuevo", price: 9000,
  location: null, year: 2020, mileage: 30000, body_type: "", fuel: "Gasolina", transmission: "", environmental_tag: "",
  drivetrain: null, power: 95, engine_displacement: null, color: "Rojo", doors: 5, seats: 5, electric_range: null,
  battery_capacity: null, charging_time: null, fast_charge: false, charging_port: null, iva_deductible: false,
  monthly_price: null, finance_price: null, description: null, slug: `seat-ibiza-con-30000km-2020-${id.slice(0, 8)}`,
  car_images: [{ image_url: "a.webp" }], car_features: [{ feature_id: "f1" }] });
const SAVE_FAILED = { create: "No se pudo añadir el vehículo. Inténtalo de nuevo.", update: "No se pudo actualizar el vehículo. Inténtalo de nuevo." };

describe("alta y edición · autorización y validación (AC-23, D-12, D-13)", () => {
  it("sin admin no escribe, no calcula el documento ni invalida", async () => {
    requireAdmin.mockResolvedValue({ ok: false, reason: "forbidden" });
    for (const result of [await createCarAction(values), await updateCarAction({ ...values, id: ID })]) {
      expect(result).toEqual({ ok: false, error: "No tienes permiso para realizar esta acción." });
    }
    expect(from).not.toHaveBeenCalled();
    expect(updateCarDocument).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("un campo no válido devuelve su mensaje; lo que no es del formulario, el genérico", async () => {
    expect(await createCarAction({ ...values, doors: 0 })).toEqual({ ok: false, error: "El número de puertas debe ser al menos 1" });
    expect(await createCarAction(null as never)).toEqual({ ok: false, error: SAVE_FAILED.create });
    expect(await updateCarAction({ ...values, id: "1" })).toEqual({ ok: false, error: SAVE_FAILED.update });
    expect(from).not.toHaveBeenCalled();
  });
});

describe("alta y edición · guardado (AC-24, D-16, D-36)", () => {
  it("el alta inserta solo en cars con id y slug del servidor, actualiza el documento e invalida `cars`", async () => {
    const builder = mockQueries({ data: row(ID), error: null });
    const result = await createCarAction({ ...values, location: "   ", id: OTHER, slug: "otro" } as never);
    expect(from.mock.calls.map(([table]) => table)).toEqual(["cars"]);
    const inserted = builder.insert.mock.calls[0][0];
    expect(inserted.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(inserted.id).not.toBe(OTHER);
    expect(inserted.slug).toBe(`seat-ibiza-con-30000km-2020-${inserted.id.slice(0, 8)}`);
    expect(inserted).toMatchObject({ variant: null, location: null, body_type: "", power: 95, engine_displacement: null });
    expect(inserted).not.toHaveProperty("images");
    expect(inserted).not.toHaveProperty("features");
    expect(result).toMatchObject({ ok: true, data: { id: ID, images: ["a.webp"], features: ["f1"] } });
    expect(updateCarDocument).toHaveBeenCalledWith(expect.objectContaining({ id: ID, brand: "Seat", features: ["f1"] }));
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it("la edición actualiza solo esa fila de cars y regenera el slug", async () => {
    const builder = mockQueries({ data: [row(ID)], error: null });
    expect(await updateCarAction({ ...values, id: ID })).toMatchObject({ ok: true, data: { id: ID } });
    expect(from.mock.calls.map(([table]) => table)).toEqual(["cars"]);
    expect(builder.eq).toHaveBeenCalledWith("id", ID);
    expect(builder.update.mock.calls[0][0]).toMatchObject({ slug: `seat-ibiza-con-30000km-2020-${ID.slice(0, 8)}` });
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it("el alta y la edición escriben las 11 columnas técnicas, cada una con su valor (AC-9, T-22g4)", async () => {
    const specs = {
      length_mm: 4969, width_mm: 1911, height_mm: 1420, weight_kg: 1895, trunk_liters: 535, fuel_tank_liters: 73.5,
      top_speed_kmh: 250, acceleration_0_100: 6.4, consumption_combined: 5.9, co2_g_km: 156, consumption_cycle: "NEDC",
    } as const;
    const builder = mockQueries({ data: row(ID), error: null }, { data: [row(ID)], error: null });
    await createCarAction({ ...values, ...specs });
    await updateCarAction({ ...values, id: ID, ...specs });
    expect(builder.insert.mock.calls[0][0]).toMatchObject(specs);
    expect(builder.update.mock.calls[0][0]).toMatchObject(specs);
  });

  it("los datos técnicos: vacío a null, el 0 se conserva y lo que no llega no se escribe (AC-9, T-22g4)", async () => {
    const builder = mockQueries({ data: row(ID), error: null }, { data: [row(ID)], error: null });
    await createCarAction({ ...values, length_mm: "", weight_kg: "1190", co2_g_km: "0", acceleration_0_100: "10,4", consumption_cycle: "" });
    expect(builder.insert.mock.calls[0][0]).toMatchObject({
      length_mm: null, weight_kg: 1190, co2_g_km: 0, acceleration_0_100: 10.4, consumption_cycle: null,
    });
    await updateCarAction({ ...values, id: ID, top_speed_kmh: null });
    const sent = JSON.parse(JSON.stringify(builder.update.mock.calls[0][0]));
    expect(sent.top_speed_kmh).toBeNull();
    expect(sent).not.toHaveProperty("length_mm");
    expect(builder.select.mock.calls[0][0]).toContain("consumption_cycle");
  });

  it("sin batería que cargar, el null de los datos eléctricos llega al insert y al update (AC-9, T-22g5)", async () => {
    const electric = { electric_range: 600, battery_capacity: 75, charging_time: 8, charging_port: "CCS", fast_charge: true };
    const cleared = { electric_range: null, battery_capacity: null, charging_time: null, charging_port: null, fast_charge: false };
    const builder = mockQueries({ data: row(ID), error: null }, { data: [row(ID)], error: null }, { data: [row(ID)], error: null });
    await createCarAction({ ...values, ...electric });
    await updateCarAction({ ...values, ...electric, id: ID });
    await updateCarAction({ ...values, ...electric, id: ID, fuel: " Eléctrico " });
    const sent = [builder.insert.mock.calls[0], ...builder.update.mock.calls].map(([payload]) => JSON.parse(JSON.stringify(payload)));
    expect(sent[0]).toMatchObject(cleared);
    expect(sent[1]).toMatchObject(cleared);
    expect(sent[2]).toMatchObject({ ...electric, fuel: "Eléctrico" });
  });

  it("la cuota se calcula en el servidor al crear y al editar; la del cliente se ignora (AC-9, T-22g4)", async () => {
    const builder = mockQueries({ data: row(ID), error: null }, { data: [row(ID)], error: null });
    await createCarAction({ ...values, price: 31900, finance_price: 30900, monthly_price: 1 } as never);
    await updateCarAction({ ...values, id: ID, price: 30900, finance_price: 0, monthly_price: 1 } as never);
    expect(builder.insert.mock.calls[0][0].monthly_price).toBe(393);
    expect(builder.update.mock.calls[0][0].monthly_price).toBe(393);
  });

  it("si falla el documento (o lanza), el coche queda guardado y solo se registra", async () => {
    mockQueries({ data: row(ID), error: null });
    updateCarDocument.mockRejectedValue(new Error("HF caído"));
    expect(await createCarAction(values)).toMatchObject({ ok: true });
    expect(console.error).toHaveBeenCalled();
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it.each([
    ["alta con error de BD", () => createCarAction(values), { data: null, error: { code: "23514", message: "secreto" } }, "create"],
    ["edición con error de BD", () => updateCarAction({ ...values, id: ID }), { data: null, error: { code: "X", message: "secreto" } }, "update"],
    ["edición que RLS no aplica (0 filas)", () => updateCarAction({ ...values, id: ID }), { data: [], error: null }, "update"],
  ] as const)("%s: mensaje genérico, sin documento ni invalidación", async (_, run, response, operation) => {
    mockQueries(response);
    expect(await run()).toEqual({ ok: false, error: SAVE_FAILED[operation] });
    expect(updateCarDocument).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });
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
