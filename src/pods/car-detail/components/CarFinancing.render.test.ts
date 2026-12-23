import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CarDetail } from "../car-detail.vm";
import CarContact from "./CarContact";
import CarFinancingSimulator from "./CarFinancingSimulator";

// T-22g1 · AC-9 (specs/001-lebauto.md): la tarjeta de precio y el simulador dan la misma cuota y la misma TAE.
const car: CarDetail = {
  brand: "Tesla", model: "Model 3", condition: "Seminuevo", images: [], features: [], year: 2021, mileage: 38500,
  fuel: "Eléctrico", transmission: "Automático", color: "Blanco", doors: 4, bodyType: "Berlina",
  environmentalTag: "CERO", price: 31900, financePrice: 30900, ivaDeductible: false,
};
const textOf = (html: string) => html.replace(/<[^>]+>/g, "").replaceAll("\u00a0", " ");
const render = (data: CarDetail) => ({
  card: textOf(renderToStaticMarkup(createElement(CarContact, { car: data }))),
  simulator: textOf(
    renderToStaticMarkup(createElement(CarFinancingSimulator, { price: data.price, financePrice: data.financePrice })),
  ),
});

describe("AC-9 · financiación de la ficha", () => {
  it.each([
    ["con precio financiado", car, "393 €"],
    ["sin precio financiado (usa el precio al contado)", { ...car, financePrice: undefined }, "406 €"],
  ])("%s, la tarjeta y el simulador muestran la misma cuota", (_case, data, payment) => {
    const { card, simulator } = render(data);
    expect(card).toContain(`Financiación desde${payment}/mes*`);
    expect(simulator).toContain(`Tu cuota mensual${payment}`);
  });

  it("los dos dicen la misma TAE y que la cuota es orientativa, no una oferta", () => {
    const { card, simulator } = render(car);
    for (const text of [card, simulator]) {
      expect(text).toContain("120 meses · TAE 9,5 %");
      expect(text).toMatch(/orientativa/);
      expect(text).toMatch(/no es una oferta vinculante/);
    }
  });

  it("el simulador conserva el grupo con nombre, el plazo pulsado y la región de estado vacía al cargar", () => {
    const html = renderToStaticMarkup(createElement(CarFinancingSimulator, { price: 31900 }));
    expect(html).toContain('role="group" aria-labelledby="financing-period-label"');
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(3);
    expect(html).toMatch(/aria-pressed="true"[^>]*>120</);
    expect(html).toMatch(/<p role="status"[^>]*><\/p>/);
  });
});
