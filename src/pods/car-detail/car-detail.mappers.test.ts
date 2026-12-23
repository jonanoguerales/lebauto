import { describe, expect, it } from "vitest";
import type { CarDetailRow } from "./api/car-detail.api-model";
import { DEFAULT_SOCIAL_IMAGE } from "@/core/seo/metadata";
import { absoluteUrl } from "@/core/seo/site";
import { buildCarJsonLd } from "./car-detail.json-ld";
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
  const slug = "tesla-model-3-c1";
  const car = { ...mapCarDetailRowToVm(row), variant: "Gran Autonomía" };

  it("AC-10, AC-37: título con versión y año, descripción, canónica e imagen social propias del coche", () => {
    const metadata = buildCarDetailMetadata(car, slug);
    expect(metadata.title).toBe("Tesla Model 3 Gran Autonomía 2021");
    expect(metadata.description).toContain("Descubre el Tesla Model 3 Gran Autonomía del año 2021");
    expect(metadata.alternates?.canonical).toBe("/coches-segunda-mano/tesla-model-3-c1");
    expect(metadata.openGraph?.images).toEqual([{ url: "a.webp", alt: "Tesla Model 3 Gran Autonomía de 2021" }]);
  });

  it("AC-10: kilómetros y precio en formato español, sea cual sea el idioma del servidor", () => {
    const { description } = buildCarDetailMetadata({ ...car, mileage: 45000, price: 32500 }, slug);
    expect(description).toContain("con 45.000 km, disponible por 32.500\u00a0€.");
  });

  it("AC-37: sin fotos usa la imagen social por defecto", () => {
    expect(buildCarDetailMetadata({ ...car, images: [] }, slug).openGraph?.images).toEqual([DEFAULT_SOCIAL_IMAGE]);
  });

  it("AC-10: un slug inexistente da el título «Vehículo no encontrado», sin canónica", () => {
    const metadata = buildCarDetailMetadata(null, slug);
    expect(metadata.title).toBe("Vehículo no encontrado");
    expect(metadata.alternates).toBeUndefined();
  });
});

describe("buildCarJsonLd (AC-37)", () => {
  const car = { ...mapCarDetailRowToVm(row), images: ["/coches/a.jpg", "https://cdn.example.com/b.webp"], financePrice: 30900 };

  it("publica el coche con su precio al contado en euros, kilómetros, año, combustible, fotos y URL absolutas", () => {
    const url = absoluteUrl("/coches-segunda-mano/tesla-model-3-c1");
    expect(buildCarJsonLd(car, "tesla-model-3-c1")).toMatchObject({
      "@type": "Car",
      name: "Tesla Model 3",
      url,
      image: [absoluteUrl("/coches/a.jpg"), "https://cdn.example.com/b.webp"],
      vehicleModelDate: "2021",
      mileageFromOdometer: { value: 38500, unitCode: "KMT" },
      fuelType: "Eléctrico",
      offers: { "@type": "Offer", url, price: 31900, priceCurrency: "EUR", availability: "https://schema.org/InStock" },
    });
  });

  it("lo que falta en la ficha no se publica", () => {
    const data = JSON.parse(JSON.stringify(buildCarJsonLd({ ...car, images: [], fuel: "" }, "a")));
    for (const key of ["image", "description", "vehicleConfiguration", "fuelType"]) expect(data).not.toHaveProperty(key);
  });

  it.each([["Reservado", "Reserved"], ["Vendido", "SoldOut"], ["KM0", "InStock"]])("«%s» → %s", (condition, availability) => {
    expect(buildCarJsonLd({ ...car, condition }, "a").offers.availability).toBe(`https://schema.org/${availability}`);
  });
});
