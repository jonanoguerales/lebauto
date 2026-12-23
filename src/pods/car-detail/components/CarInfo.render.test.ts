import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CarDetail } from "../car-detail.vm";
import CarInfo from "./CarInfo";

// T-22f3 · AC-9 (specs/001-lebauto.md): distintivo, IVA y pestañas de la ficha, también con datos que faltan.
const car: CarDetail = {
  brand: "Tesla", model: "Model 3", condition: "Seminuevo", description: "Un solo propietario.", images: [], features: [],
  year: 2021, mileage: 38500, fuel: "Eléctrico", transmission: "Automático", color: "Blanco", doors: 4,
  environmentalTag: "CERO", price: 31900, ivaDeductible: true,
};
const noDetails = { fuel: "", transmission: "" };
const render = (data: Partial<CarDetail> = {}) => renderToStaticMarkup(createElement(CarInfo, { car: { ...car, ...data } }));

describe("CarInfo (AC-9)", () => {
  it.each(["CERO", "ECO", "C", "B"])("el texto alternativo dice que el distintivo es %s", (environmentalTag) => {
    const html = render({ environmentalTag });
    expect(html).toContain(`alt="Distintivo ambiental ${environmentalTag}"`);
    expect(html).toContain(`/distintivos/${environmentalTag}.svg`);
  });

  it.each(["", "Sin etiqueta"])("con el distintivo «%s» no pide ninguna imagen", (environmentalTag) => {
    expect(render({ environmentalTag })).not.toContain("<img");
  });

  it("escribe «IVA deducible» como el resto de la web", () => {
    expect(render()).toContain("IVA deducible");
    expect(render({ ivaDeductible: false })).not.toContain("IVA");
  });

  it("con descripción y detalles hay dos pestañas y se abre la descripción", () => {
    const html = render();
    expect(html.match(/role="tab"/g)).toHaveLength(2);
    expect(html).toMatch(/<div(?=[^>]*role="tablist")[^>]*aria-label="Información del vehículo"/);
    expect(html).toMatch(/aria-selected="true"[^>]*>Descripción</);
  });

  it("sin descripción quedan los detalles técnicos a la vista, sin pestañas y con los títulos en orden", () => {
    const html = render({ description: undefined });
    expect(html).not.toMatch(/role="tab/);
    expect(html).toMatch(/<h2[^>]*>Detalles técnicos<\/h2>.*<h3[^>]*>Motor<\/h3>.*Eléctrico/);
  });

  it("sin detalles queda la descripción, y sin nada no hay bloque vacío", () => {
    const html = render(noDetails);
    expect(html).not.toMatch(/role="tab|Detalles técnicos/);
    expect(html).toMatch(/<h2[^>]*>Descripción<\/h2>.*Un solo propietario\./);
    expect(render({ ...noDetails, description: undefined })).not.toMatch(/<h2|Descripción|Detalles/);
  });
});
