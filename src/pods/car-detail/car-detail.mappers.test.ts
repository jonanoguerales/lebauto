import { describe, expect, it } from "vitest";
import type { CarDetailRowWithRelations } from "./api/car-detail.api-model";
import { mapCarDetailRowToVm } from "./car-detail.mappers";
import { buildCarDetailMetadata } from "./car-detail.metadata";

// T-08a · AC-9 / AC-10 (specs/001-lebauto.md): la ficha recibe un VM en camelCase, sin `null` de la BD, y sus
// metadatos salen del mismo VM.
const row: CarDetailRowWithRelations = {
  id: "c1",
  brand: "Tesla",
  model: "Model 3",
  variant: null,
  condition: "Seminuevo",
  price: 31900,
  location: "Madrid",
  year: 2021,
  mileage: 38500,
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
  electric_range: 491,
  battery_capacity: 75,
  charging_time: null,
  fast_charge: true,
  charging_port: null,
  iva_deductible: false,
  monthly_price: 399,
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
  images: ["a.webp", "b.webp"],
  features: ["Navegador", "Cámara trasera"],
};

describe("mapCarDetailRowToVm", () => {
  it("AC-9: pasa a camelCase los datos, el precio, las imágenes y el equipamiento", () => {
    const car = mapCarDetailRowToVm(row);
    expect(car).toMatchObject({
      brand: "Tesla",
      model: "Model 3",
      year: 2021,
      mileage: 38500,
      bodyType: "Berlina",
      environmentalTag: "0",
      electricRange: 491,
      batteryCapacity: 75,
      price: 31900,
      monthlyPrice: 399,
      ivaDeductible: false,
      images: ["a.webp", "b.webp"],
      features: ["Navegador", "Cámara trasera"],
    });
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

  it("AC-10: sin imágenes usa el placeholder como imagen OG", () => {
    const metadata = buildCarDetailMetadata(mapCarDetailRowToVm({ ...row, images: [] }));
    expect(metadata.openGraph?.images).toBe("/placeholder.svg");
  });

  it("AC-10: un slug inexistente da el título «Vehículo no encontrado»", () => {
    expect(buildCarDetailMetadata(null).title).toBe("Vehículo no encontrado");
  });
});
