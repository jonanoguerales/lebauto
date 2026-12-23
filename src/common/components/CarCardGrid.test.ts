import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CARD_FINANCING_MONTHS, FINANCING_TAE, formatTae } from "@/common/helpers/financing";
import CarCardGrid, { type CarCardGridData } from "./CarCardGrid";
import { FinancingNote } from "./FinancingNote";

// T-22f3 · AC-1 (specs/001-lebauto.md): tarjeta de coche de la portada y nota de la cuota de los listados (también AC-6).
const car: CarCardGridData = {
  slug: "tesla-model-3", brand: "Tesla", model: "Model 3", condition: "Seminuevo", price: 31900, monthlyPrice: 393,
  ivaDeductible: true, images: [], year: 2021, mileage: 38500, power: 440, fuel: "Eléctrico", environmentalTag: "CERO",
};
const render = (data: Partial<CarCardGridData> = {}) => renderToStaticMarkup(createElement(CarCardGrid, { car: { ...car, ...data } }));

describe("CarCardGrid (AC-1)", () => {
  it("es un enlace con su nombre que envuelve un <article>, con todos los datos", () => {
    const html = render();
    expect(html).toMatch(/^<a [^>]*aria-label="Ver detalles del Tesla Model 3"[^>]*><article>/);
    for (const part of ["440 CV", "38.500 km", "31.900\u00a0€", "393\u00a0€/mes*", "IVA deducible", 'alt="Distintivo ambiental CERO"']) {
      expect(html).toContain(part);
    }
  });

  it.each([undefined, 0])("con cuota y potencia %s no enseña ninguna de las dos", (missing) => {
    const html = render({ power: missing, monthlyPrice: missing });
    expect(html).not.toMatch(/undefined|Potencia|CV|\/mes/);
    expect(html).toContain("31.900\u00a0€");
  });

  it.each(["", "Sin etiqueta"])("con el distintivo «%s» no pide ninguna imagen de distintivo", (environmentalTag) => {
    expect(render({ environmentalTag })).not.toMatch(/distintivo/i);
  });
});

describe("FinancingNote (AC-1, AC-6)", () => {
  const note = (cars: { monthlyPrice?: number }[]) => renderToStaticMarkup(createElement(FinancingNote, { cars }));

  it("dice plazo, TAE y que la cuota es orientativa, con los valores de financing.ts", () => {
    const html = note([{}, { monthlyPrice: 393 }]);
    expect(html).toContain(`${CARD_FINANCING_MONTHS} meses · TAE ${formatTae(FINANCING_TAE)}`);
    expect(html).toContain("orientativa");
  });

  it("no sale si ningún coche del listado enseña cuota", () => {
    expect(note([])).toBe("");
    expect(note([{}, { monthlyPrice: 0 }])).toBe("");
  });
});
