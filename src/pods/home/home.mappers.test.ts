import { describe, expect, it } from "vitest";
import type { HomeChargerRow, HomeElectricVehicleRow } from "./api/home.api-model";
import {
  HOME_CHARGERS_LIMIT,
  mapChargerRowToVm,
  mapChargerRowsToVm,
  mapElectricVehicleRowToVm,
  mapElectricVehicleRowsToVm,
} from "./home.mappers";

// T-10c · AC-1 (specs/001-lebauto.md): la portada pinta coches eléctricos y cargadores reales, leídos en el
// servidor y adaptados a las tarjetas comunes (CarCardGrid y ChargerCard, AC-11) sin `null` de la BD.
// T-14a: cada coche llega de una sola consulta con sus imágenes embebidas (`car_images(image_url)`).
const carRow: HomeElectricVehicleRow = {
  id: "car1",
  brand: "Tesla",
  model: "Model 3",
  variant: "Gran Autonomía",
  condition: "Seminuevo",
  price: 32900,
  year: 2022,
  mileage: 18000,
  fuel: "Eléctrico",
  environmental_tag: "0",
  power: 351,
  iva_deductible: true,
  monthly_price: 399,
  slug: "tesla-model-3",
  car_images: [{ image_url: "https://example.com/1.webp" }, { image_url: "https://example.com/2.webp" }],
};

const chargerRow: HomeChargerRow = {
  id: "ch1",
  slug: "wallbox-commander-2",
  name: "Commander 2",
  brand: null,
  power_kw: 22,
  connector_type: "Tipo 2",
  price_eur: 1290,
  installation_cost_eur: null,
  features: null,
  description: null,
  image_url: null,
  category: "community",
};

describe("mapElectricVehicleRowToVm", () => {
  it("AC-1: adapta la fila de cars al contrato de CarCardGrid con su id", () => {
    expect(mapElectricVehicleRowToVm(carRow)).toEqual({
      id: "car1",
      slug: "tesla-model-3",
      brand: "Tesla",
      model: "Model 3",
      variant: "Gran Autonomía",
      condition: "Seminuevo",
      price: 32900,
      monthlyPrice: 399,
      ivaDeductible: true,
      images: ["https://example.com/1.webp", "https://example.com/2.webp"],
      year: 2022,
      mileage: 18000,
      power: 351,
      fuel: "Eléctrico",
      environmentalTag: "0",
    });
  });

  it("AC-1: los null que devuelve Supabase pasan a undefined", () => {
    const vm = mapElectricVehicleRowToVm({ ...carRow, slug: null, variant: null, power: null, monthly_price: null });
    expect(Object.values(vm)).not.toContain(null);
  });

  it("AC-1: aplana las imágenes embebidas conservando su orden (la primera es la portada)", () => {
    const car_images = [{ image_url: "c.webp" }, { image_url: "a.webp" }, { image_url: "b.webp" }];
    expect(mapElectricVehicleRowToVm({ ...carRow, car_images }).images).toEqual(["c.webp", "a.webp", "b.webp"]);
    expect(mapElectricVehicleRowToVm({ ...carRow, car_images: [] }).images).toEqual([]);
  });

  it("AC-1: conserva el orden de la consulta", () => {
    const rows = [carRow, { ...carRow, id: "car2" }, { ...carRow, id: "car3" }];
    expect(mapElectricVehicleRowsToVm(rows).map((car) => car.id)).toEqual(["car1", "car2", "car3"]);
  });
});

describe("mapChargerRowToVm", () => {
  it("AC-1 · AC-11: adapta la fila de chargers al contrato de ChargerCard", () => {
    expect(mapChargerRowToVm(chargerRow)).toEqual({
      id: "ch1",
      slug: "wallbox-commander-2",
      name: "Commander 2",
      brand: undefined,
      powerKw: 22,
      connectorType: "Tipo 2",
      priceEur: 1290,
      installationCostEur: undefined,
      features: [],
      description: undefined,
      imageUrl: undefined,
      category: "community",
    });
  });

  it("AC-1: la portada se queda con los 8 primeros cargadores, en el mismo orden", () => {
    const rows = Array.from({ length: 11 }, (_, i) => ({ ...chargerRow, id: `ch${i}` }));
    const vms = mapChargerRowsToVm(rows);
    expect(HOME_CHARGERS_LIMIT).toBe(8);
    expect(vms.map((charger) => charger.id)).toEqual(rows.slice(0, 8).map((row) => row.id));
  });

  it("AC-1: sin cargadores devuelve una lista vacía", () => {
    expect(mapChargerRowsToVm([])).toEqual([]);
  });
});
