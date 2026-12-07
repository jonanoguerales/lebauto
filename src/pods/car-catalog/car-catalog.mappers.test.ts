import { describe, expect, it } from "vitest";
import type { CatalogCarRow } from "./api/car-catalog.api-model";
import { mapCarRowToCatalogCar, mapCarRowsToCatalogCars } from "./car-catalog.mappers";

// T-07a · AC-3 / AC-4: la UI del catálogo recibe un VM en camelCase, sin `null` de la BD.
// T-14a · AC-3: la fila llega de una sola consulta con las imágenes embebidas (`car_images(image_url)`).
const row: CatalogCarRow = {
  id: "c1",
  brand: "Tesla",
  model: "Model 3",
  variant: null,
  condition: "Seminuevo",
  price: 32000,
  location: null,
  year: 2022,
  mileage: 15000,
  body_type: "Berlina",
  fuel: "Eléctrico",
  transmission: "Automático",
  environmental_tag: "0",
  drivetrain: null,
  power: 283,
  engine_displacement: null,
  color: "Blanco",
  doors: 4,
  seats: 5,
  iva_deductible: false,
  monthly_price: 399,
  finance_price: null,
  slug: "tesla-model-3-c1",
  car_images: [{ image_url: "a.webp" }],
};

describe("mapCarRowToCatalogCar", () => {
  it("AC-3: pasa a camelCase y convierte los null en undefined", () => {
    expect(mapCarRowToCatalogCar(row)).toEqual({
      id: "c1",
      slug: "tesla-model-3-c1",
      brand: "Tesla",
      model: "Model 3",
      variant: undefined,
      condition: "Seminuevo",
      price: 32000,
      financePrice: undefined,
      monthlyPrice: 399,
      ivaDeductible: false,
      images: ["a.webp"],
      year: 2022,
      mileage: 15000,
      power: 283,
      engineDisplacement: undefined,
      fuel: "Eléctrico",
      bodyType: "Berlina",
      transmission: "Automático",
      environmentalTag: "0",
      drivetrain: undefined,
      color: "Blanco",
      location: undefined,
      doors: 4,
      seats: 5,
    });
  });

  it("AC-3: un coche sin imágenes embebidas deja una lista vacía", () => {
    expect(mapCarRowToCatalogCar({ ...row, car_images: [] }).images).toEqual([]);
  });

  it("AC-3: aplana las imágenes embebidas conservando el orden de la consulta (la primera es la portada)", () => {
    const car_images = [{ image_url: "z.webp" }, { image_url: "a.webp" }, { image_url: "m.webp" }];
    expect(mapCarRowToCatalogCar({ ...row, car_images }).images).toEqual(["z.webp", "a.webp", "m.webp"]);
  });

  it("AC-3: no expone columnas que el catálogo no usa", () => {
    const vm = mapCarRowToCatalogCar(row);
    expect(vm).not.toHaveProperty("description");
    expect(vm).not.toHaveProperty("body_type");
  });

  it("AC-3: mapea listas conservando el orden", () => {
    const second = { ...row, id: "c2" };
    expect(mapCarRowsToCatalogCars([row, second]).map((car) => car.id)).toEqual(["c1", "c2"]);
  });
});
