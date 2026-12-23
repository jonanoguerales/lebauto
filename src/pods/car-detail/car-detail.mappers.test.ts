import { describe, expect, it } from "vitest";
import type { CarDetailRow } from "./api/car-detail.api-model";
import { mapCarDetailRowToVm } from "./car-detail.mappers";
import { buildCarDetailMetadata } from "./car-detail.metadata";

// T-08a · AC-9 / AC-10 (specs/001-lebauto.md): la ficha recibe un VM en camelCase, sin `null` de la BD, y sus
// metadatos salen del mismo VM. T-14a: la fila llega de una sola consulta con `car_images(image_url)` y
// `features(name)` embebidas.
const row: CarDetailRow = {
  brand: "Tesla",
  model: "Model 3",
  variant: null,
  condition: "Seminuevo",
  price: 31900,
  location: "Madrid",
  year: 2021,
  mileage: 38500,
  fuel: "Eléctrico",
  transmission: "Automático",
  environmental_tag: "0",
  power: 283,
  color: "Blanco",
  doors: 4,
  length_mm: 4694,
  width_mm: 1849,
  height_mm: 1443,
  weight_kg: 1919,
  trunk_liters: 561,
  fuel_tank_liters: null,
  top_speed_kmh: 233,
  acceleration_0_100: 4.4,
  consumption_combined: 14.7,
  co2_g_km: 0,
  consumption_cycle: "WLTP",
  iva_deductible: false,
  finance_price: null,
  description: null,
  slug: "tesla-model-3-c1",
  dealership_name: "Lebauto Madrid",
  dealership_address: "Calle Límite 16, 28850 Torrejón de Ardoz, Madrid",
  dealership_phone: null,
  dealership_hours_weekdays: "09:00 a 20:00",
  dealership_hours_saturday: null,
  dealership_hours_sunday_status: "Cerrado",
  latitude: 40.4609,
  longitude: -3.4697,
  car_images: [{ image_url: "a.webp" }, { image_url: "b.webp" }],
  features: [{ name: "Cámara trasera" }, { name: "Navegador" }],
};

describe("mapCarDetailRowToVm", () => {
  it("AC-9: pasa a camelCase los datos, el precio, las imágenes y el equipamiento", () => {
    const car = mapCarDetailRowToVm(row);
    expect(car).toMatchObject({
      brand: "Tesla",
      model: "Model 3",
      year: 2021,
      mileage: 38500,
      environmentalTag: "0",
      price: 31900,
      ivaDeductible: false,
      images: ["a.webp", "b.webp"],
      features: ["Cámara trasera", "Navegador"],
    });
  });

  it("AC-9: aplana imágenes y equipamiento embebidos conservando el orden de la consulta", () => {
    const car = mapCarDetailRowToVm({
      ...row,
      car_images: [{ image_url: "z.webp" }, { image_url: "a.webp" }],
      features: [{ name: "Techo solar" }, { name: "ABS" }],
    });
    expect(car.images).toEqual(["z.webp", "a.webp"]);
    expect(car.features).toEqual(["Techo solar", "ABS"]);
  });

  it("AC-9: sin imágenes ni equipamiento embebidos deja listas vacías", () => {
    const car = mapCarDetailRowToVm({ ...row, car_images: [], features: [] });
    expect(car.images).toEqual([]);
    expect(car.features).toEqual([]);
  });

  it("AC-9: el concesionario y las coordenadas del mapa llegan en camelCase", () => {
    const car = mapCarDetailRowToVm(row);
    expect(car).toMatchObject({
      dealershipName: "Lebauto Madrid",
      dealershipAddress: "Calle Límite 16, 28850 Torrejón de Ardoz, Madrid",
      dealershipHoursWeekdays: "09:00 a 20:00",
      dealershipHoursSundayStatus: "Cerrado",
      latitude: 40.4609,
      longitude: -3.4697,
    });
  });

  it("AC-9: las columnas nullable pasan a undefined (los componentes aplican sus valores por defecto)", () => {
    const car = mapCarDetailRowToVm(row);
    expect(car.variant).toBeUndefined();
    expect(car.description).toBeUndefined();
    expect(car.financePrice).toBeUndefined();
    expect(car.dealershipPhone).toBeUndefined();
    expect(car.dealershipHoursSaturday).toBeUndefined();
    expect(Object.values(car)).not.toContain(null);
  });

  it("AC-9 (T-22g3): los datos técnicos llegan tal cual, el 0 de CO2 se conserva y lo que falta queda sin definir", () => {
    const car = mapCarDetailRowToVm(row);
    expect(car).toMatchObject({
      lengthMm: 4694, widthMm: 1849, heightMm: 1443, weightKg: 1919, trunkLiters: 561, topSpeedKmh: 233,
      acceleration0To100: 4.4, consumptionCombined: 14.7, co2GKm: 0, consumptionCycle: "WLTP",
    });
    expect(car.fuelTankLiters).toBeUndefined();
  });

  it("AC-9 (T-22g3): con las 11 columnas técnicas a null, el VM no lleva ningún dato técnico", () => {
    const vm = mapCarDetailRowToVm({
      ...row, length_mm: null, width_mm: null, height_mm: null, weight_kg: null, trunk_liters: null, fuel_tank_liters: null,
      top_speed_kmh: null, acceleration_0_100: null, consumption_combined: null, co2_g_km: null, consumption_cycle: null,
    });
    const { lengthMm, widthMm, heightMm, weightKg, trunkLiters, fuelTankLiters, topSpeedKmh, acceleration0To100,
      consumptionCombined, co2GKm, consumptionCycle } = vm;
    expect([lengthMm, widthMm, heightMm, weightKg, trunkLiters, fuelTankLiters, topSpeedKmh, acceleration0To100,
      consumptionCombined, co2GKm, consumptionCycle]).toEqual(Array(11).fill(undefined));
  });

  it("AC-9 (T-22g3): sin potencia (null, o 0 desde el dashboard) no hay dato", () => {
    for (const power of [null, 0]) expect(mapCarDetailRowToVm({ ...row, power }).power).toBeUndefined();
  });

  it("AC-9 (T-22f3): una descripción vacía o en blanco es un dato ausente", () => {
    for (const description of ["", "  \n"]) expect(mapCarDetailRowToVm({ ...row, description }).description).toBeUndefined();
  });

  it("AC-9: no expone columnas de la BD en snake_case", () => {
    const keys = Object.keys(mapCarDetailRowToVm(row));
    expect(keys.filter((key) => key.includes("_"))).toEqual([]);
  });
});

describe("buildCarDetailMetadata", () => {
  it("AC-10: título, descripción e imagen OG propios del coche", () => {
    const metadata = buildCarDetailMetadata(mapCarDetailRowToVm(row));
    expect(metadata.title).toBe("Tesla Model 3 - Lebauto");
    expect(metadata.description).toContain("Descubre el Tesla Model 3 del año 2021");
    expect(metadata.openGraph?.images).toBe("a.webp");
  });

  it("AC-10: kilómetros y precio en formato español, sea cual sea el idioma del servidor", () => {
    const car = { ...mapCarDetailRowToVm(row), mileage: 45000, price: 32500 };
    expect(buildCarDetailMetadata(car).description).toContain("con 45.000 km, disponible por 32.500 €.");
  });

  it("AC-10: sin imágenes usa el placeholder como imagen OG", () => {
    const metadata = buildCarDetailMetadata(mapCarDetailRowToVm({ ...row, car_images: [] }));
    expect(metadata.openGraph?.images).toBe("/placeholder.svg");
  });

  it("AC-10: un slug inexistente da el título «Vehículo no encontrado»", () => {
    expect(buildCarDetailMetadata(null).title).toBe("Vehículo no encontrado");
  });
});
