import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CarDetail } from "../car-detail.vm";
import CarDimensionsPerformance from "./CarDimensionsPerformance";
import CarInfo from "./CarInfo";
import CarLocation from "./CarLocation";
import CarLocationInfo from "./CarLocationInfo";
import CarTechnicalDetails from "./CarTechnicalDetails";

// T-22g3 · AC-9 (specs/001-lebauto.md): HTML de los datos técnicos y del concesionario con datos completos, parciales y sin datos.
const bare: CarDetail = {
  brand: "Toyota", model: "Tacoma", variant: "TRD Off-Road", condition: "Reservado", images: [], features: [], year: 2019,
  mileage: 74000, fuel: "Gasolina", power: 278, transmission: "Automático", color: "Beige", doors: 4,
  environmentalTag: "C", price: 42900, ivaDeductible: true,
};
const tacoma: CarDetail = {
  ...bare, lengthMm: 5392, widthMm: 1910, heightMm: 1793, fuelTankLiters: 79.9, consumptionCombined: 11.8, co2GKm: 278,
  consumptionCycle: "EPA",
};
const tesla: CarDetail = {
  ...bare, fuel: "Eléctrico", lengthMm: 4694, widthMm: 1849, heightMm: 1443, weightKg: 1919, trunkLiters: 561,
  topSpeedKmh: 233, acceleration0To100: 4.4, consumptionCombined: 14.7, co2GKm: 0, consumptionCycle: "WLTP",
};
const FILLERS = /N\/A|undefined|null|NaN|Desconocid|>\s*-\s*</;

const html = (component: ComponentType<{ car: CarDetail }>, car: CarDetail) => renderToStaticMarkup(createElement(component, { car }));
const textOf = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("AC-9 · dimensiones y prestaciones", () => {
  it("un eléctrico muestra sus datos con el ciclo, y ni rastro del depósito", () => {
    const text = textOf(html(CarDimensionsPerformance, tesla));
    for (const part of ["Longitud: 4,69 m", "Anchura: 1,85 m", "Altura: 1,44 m", "Peso 1919 kg", "Maletero 561 l", "233 km/h",
      "4,4 s", "14,7 kWh/100 km", "0 g/km", "Ciclo WLTP"]) expect(text).toContain(part);
    expect(text).not.toContain("Depósito");
  });

  it("con datos parciales solo salen los que hay (Tacoma)", () => {
    const markup = html(CarDimensionsPerformance, tacoma);
    const text = textOf(markup);
    for (const part of ["Longitud: 5,39 m", "Depósito 79,9 l", "11,8 l/100 km", "278 g/km", "Ciclo EPA"]) expect(text).toContain(part);
    for (const part of ["Peso", "Maletero", "Velocidad", "0-100"]) expect(text).not.toContain(part);
    expect(markup).not.toMatch(FILLERS);
  });

  it("sin ningún dato de una mitad se quita esa mitad, y sin ninguno el bloque entero", () => {
    expect(textOf(html(CarDimensionsPerformance, { ...bare, topSpeedKmh: 180 }))).not.toContain("Dimensiones");
    expect(textOf(html(CarDimensionsPerformance, { ...bare, lengthMm: 4500 }))).not.toContain("Prestaciones");
    expect(html(CarDimensionsPerformance, bare)).toBe("");
  });

  it("la altura se ve aunque falte la anchura, y al revés", () => {
    expect(textOf(html(CarDimensionsPerformance, { ...bare, heightMm: 1793 }))).toMatch(/Altura: 1,79 m$/);
    expect(textOf(html(CarDimensionsPerformance, { ...bare, widthMm: 1910 }))).toMatch(/Anchura: 1,91 m$/);
  });
});

describe("AC-9 · detalles técnicos", () => {
  it("usa los mismos datos que el bloque de dimensiones", () => {
    const text = textOf(html(CarTechnicalDetails, tesla));
    for (const part of ["Potencia: 278 CV", "Consumo combinado (WLTP): 14,7 kWh/100 km", "Emisiones CO₂ (WLTP): 0 g/km",
      "Longitud: 4694 mm", "Anchura: 1849 mm", "Altura: 1443 mm", "Maletero: 561 l", "Peso: 1919 kg"]) expect(text).toContain(part);
  });

  it("lo que falta no se muestra: ni filas de relleno ni el grupo vacío", () => {
    const partial = html(CarTechnicalDetails, tacoma);
    expect(partial).not.toMatch(FILLERS);
    expect(partial).not.toMatch(/Peso|Maletero/);
    const empty = html(CarTechnicalDetails, { ...bare, power: undefined, transmission: "" });
    expect(textOf(empty)).toBe("Motor Combustible: Gasolina");
  });

  it("la cabecera de la ficha tampoco rellena potencia, transmisión ni ubicación", () => {
    const markup = html(CarInfo, { ...bare, power: undefined, transmission: "" });
    expect(markup).not.toMatch(FILLERS);
    expect(textOf(markup)).not.toMatch(/Potencia|Transmisión|Ubicación|CV/);
  });
});

describe("AC-9 · concesionario", () => {
  it("con datos: horario, tel: y cómo llegar", () => {
    const markup = html(CarLocationInfo, {
      ...bare, dealershipName: "Lebauto Centro", dealershipAddress: "Calle Uno 1", dealershipPhone: "+34 912 34 56 78",
      dealershipHoursSaturday: "10:00 a 14:00",
    });
    expect(markup).toContain('href="tel:+34912345678"');
    expect(markup).toContain("query=Calle%20Uno%201");
    expect(textOf(markup)).toContain("Sábado: 10:00 a 14:00");
    expect(textOf(markup)).not.toMatch(/Lunes|Domingo/);
  });

  it("sin nombre no inventa ninguno, tampoco en los nombres accesibles", () => {
    const markup = html(CarLocationInfo, { ...bare, dealershipPhone: "912345678" });
    expect(markup).not.toContain("<h3");
    expect(markup).toContain('aria-label="Llamar al concesionario"');
    expect(markup).not.toContain("Cómo llegar");
  });

  it("con nombre pero sin dirección, ciudad ni coordenadas: tarjeta sin mapa ni «Cómo llegar»", () => {
    const markup = html(CarLocation, { ...bare, dealershipName: "Lebauto Centro" });
    expect(textOf(markup)).toContain("Lebauto Centro");
    expect(markup).not.toMatch(/<iframe|google\.com|Cómo llegar/);
  });

  it("solo con la ciudad: mapa de la ciudad, sin tarjeta; sin ningún dato, ni la sección", () => {
    const city = html(CarLocation, { ...bare, location: "Bilbao" });
    expect(city).toContain("maps?q=Bilbao&amp;");
    expect(city).not.toMatch(/<h3|tel:/);
    expect(html(CarLocation, bare)).toBe("");
  });
});
