import { beforeEach, describe, expect, it, vi } from "vitest";

// T-15c2b · AC-24 (características de un vehículo) y AC-23 (dashboard protegido), specs/001-lebauto.md.
// D-12 (Zod), D-13 (admin), D-16 (errores genéricos) y D-36 (invalidación, también tras escrituras ya hechas).
const requireAdmin = vi.fn();
const updateTag = vi.fn();
const updateCarDocument = vi.fn();
const from = vi.fn();

vi.mock("@/core/auth/require-admin", () => ({ requireAdmin: () => requireAdmin() }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("@/utils/carDocuments", () => ({ updateCarDocument: (car: unknown) => updateCarDocument(car) }));
vi.mock("@/core/supabase/server", () => ({ createClient: async () => ({ from }) }));

const { saveCarFeaturesAction, createCarFeatureAction } = await import("./dashboard-vehicles.features.actions");

const ID = "3f1c7a52-8a43-4b8e-9d2f-0c6b1e2a4d5f";
const F1 = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const F2 = "1b2c3d4e-5f6a-4b7c-9d8e-0f1a2b3c4d5e";
const F3 = "2c3d4e5f-6a7b-4c8d-9e0f-1a2b3c4d5e6f";
const FAILED = { ok: false, error: "No se pudieron actualizar las características. Inténtalo de nuevo." };
const CREATE_FAILED = { ok: false, error: "No se pudo añadir la característica. Inténtalo de nuevo." };
const FORBIDDEN = { ok: false, error: "No tienes permiso para realizar esta acción." };
const DB_ERROR = { data: null, error: { code: "X", message: "secreto" } };
const OK = { data: null, error: null };

// Query builder simulado: cada método encadena y cada `await` resuelve la siguiente respuesta de la cola.
function mockQueries(...responses: { data: unknown; error: unknown }[]) {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ["insert", "delete", "select", "eq", "in", "order", "single", "maybeSingle", "overrideTypes"]) {
    builder[method] = vi.fn(() => builder);
  }
  (builder as Record<string, unknown>).then = (resolve: (value: unknown) => unknown) =>
    Promise.resolve(responses.shift()).then(resolve);
  from.mockReturnValue(builder);
  return builder;
}

const current = { data: [{ feature_id: F1 }, { feature_id: F2 }], error: null };
const carRow = (features: string[]) => ({ data: {
  id: ID, brand: "Seat", model: "Ibiza", variant: null, condition: "Seminuevo", price: 9000, location: null, year: 2020,
  mileage: 1, body_type: "", fuel: "Gasolina", transmission: "", environmental_tag: "", drivetrain: null, power: null,
  engine_displacement: null, color: "Rojo", doors: 5, seats: 5, electric_range: null, battery_capacity: null,
  charging_time: null, fast_charge: false, charging_port: null, iva_deductible: false, monthly_price: null,
  finance_price: null, description: null, slug: "s", car_images: [], car_features: features.map((feature_id) => ({ feature_id })),
}, error: null });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  requireAdmin.mockResolvedValue({ ok: true, user: { id: "admin" } });
  updateCarDocument.mockResolvedValue({ success: true, message: "" });
});

describe("autorización y validación (AC-23, D-12, D-13)", () => {
  it("sin admin no lee ni escribe", async () => {
    requireAdmin.mockResolvedValue({ ok: false, reason: "forbidden" });
    expect(await saveCarFeaturesAction({ carId: ID, featureIds: [] })).toEqual(FORBIDDEN);
    expect(await createCarFeatureAction({ name: "Techo solar" })).toEqual(FORBIDDEN);
    expect(from).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it.each([
    ["carId no válido", { carId: "1", featureIds: [] }],
    ["un id de característica no válido", { carId: ID, featureIds: ["x"] }],
    ["ids repetidos", { carId: ID, featureIds: [F1, F1] }],
  ])("%s: mensaje genérico sin tocar la base", async (_, input) => {
    expect(await saveCarFeaturesAction(input)).toEqual(FAILED);
    expect(from).not.toHaveBeenCalled();
  });

  it("un nombre vacío o largo da su mensaje; una entrada que no es objeto, el genérico", async () => {
    expect(await createCarFeatureAction({ name: "   " })).toEqual({ ok: false, error: "Escribe el nombre de la característica." });
    expect(await createCarFeatureAction({ name: "a".repeat(81) })).toEqual({
      ok: false, error: "El nombre no puede superar los 80 caracteres.",
    });
    expect(await createCarFeatureAction(null as never)).toEqual(CREATE_FAILED);
    expect(from).not.toHaveBeenCalled();
  });
});

describe("saveCarFeaturesAction (AC-24, D-16, D-36)", () => {
  it("inserta solo las nuevas, borra solo las desmarcadas y cierra con documento y tag", async () => {
    const builder = mockQueries(current, OK, OK, carRow([F2, F3]));
    const result = await saveCarFeaturesAction({ carId: ID, featureIds: [F2, F3] });
    expect(builder.insert).toHaveBeenCalledWith([{ car_id: ID, feature_id: F3 }]);
    expect(builder.in).toHaveBeenCalledWith("feature_id", [F1]);
    // Primero inserta y después borra: el coche nunca se queda sin las que conserva.
    expect(builder.insert.mock.invocationCallOrder[0]).toBeLessThan(builder.delete.mock.invocationCallOrder[0]);
    expect(result).toMatchObject({ ok: true, data: { id: ID, features: [F2, F3] } });
    expect(updateCarDocument).toHaveBeenCalledWith(expect.objectContaining({ id: ID, features: [F2, F3] }));
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it("sin cambios no escribe, pero recalcula el documento e invalida", async () => {
    const builder = mockQueries(current, carRow([F1, F2]));
    expect(await saveCarFeaturesAction({ carId: ID, featureIds: [F2, F1] })).toMatchObject({ ok: true });
    expect(builder.insert).not.toHaveBeenCalled();
    expect(builder.delete).not.toHaveBeenCalled();
    expect(updateTag).toHaveBeenCalledWith("cars");
  });

  it.each([
    ["falla la lectura", [DB_ERROR]],
    ["falla la inserción", [current, DB_ERROR]],
  ])("si %s: mensaje genérico, sin documento ni invalidación", async (_, responses) => {
    mockQueries(...responses);
    expect(await saveCarFeaturesAction({ carId: ID, featureIds: [F3] })).toEqual(FAILED);
    expect(updateCarDocument).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it.each([
    ["falla el borrado tras insertar", [current, OK, DB_ERROR]],
    ["falla la relectura tras guardar", [current, OK, OK, DB_ERROR]],
  ])("si %s: mensaje genérico, pero invalida `cars` (failAfterWrite)", async (_, responses) => {
    mockQueries(...responses);
    expect(await saveCarFeaturesAction({ carId: ID, featureIds: [F3] })).toEqual(FAILED);
    expect(updateCarDocument).not.toHaveBeenCalled();
    expect(updateTag).toHaveBeenCalledWith("cars");
  });
});

describe("createCarFeatureAction (AC-24, D-16, D-36)", () => {
  it("crea con el nombre recortado e invalida `features`", async () => {
    const builder = mockQueries({ data: { id: F3, name: "Techo solar" }, error: null });
    expect(await createCarFeatureAction({ name: "  Techo solar " })).toEqual({ ok: true, data: { id: F3, name: "Techo solar" } });
    expect(builder.insert).toHaveBeenCalledWith({ name: "Techo solar" });
    expect(updateTag).toHaveBeenCalledWith("features");
  });

  it("un nombre repetido (unique de la tabla) da el mensaje genérico sin invalidar", async () => {
    mockQueries({ data: null, error: { code: "23505", message: "duplicate key value violates unique constraint" } });
    expect(await createCarFeatureAction({ name: "Techo solar" })).toEqual(CREATE_FAILED);
    expect(updateTag).not.toHaveBeenCalled();
  });
});
