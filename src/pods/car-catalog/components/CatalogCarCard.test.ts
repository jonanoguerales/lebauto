import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CatalogCar } from "../car-catalog.vm";
import CatalogCarCard from "./CatalogCarCard";

// T-22f3 · AC-6 (specs/001-lebauto.md): tarjeta del listado del catálogo, con todos los datos y con datos que faltan.
const car: CatalogCar = {
  id: "1", slug: "bmw-i4", brand: "BMW", model: "i4", condition: "Seminuevo", price: 61900, financePrice: 60400,
  monthlyPrice: 769, ivaDeductible: true, images: [], year: 2023, mileage: 18200, power: 544, fuel: "Eléctrico",
  bodyType: "Berlina", transmission: "Automático", environmentalTag: "ECO", color: "Azul", doors: 4, seats: 5,
};
const render = (data: Partial<CatalogCar> = {}) => renderToStaticMarkup(createElement(CatalogCarCard, { car: { ...car, ...data } }));

describe("CatalogCarCard (AC-6)", () => {
  it("es un enlace con su nombre que envuelve un <article>, con todos los datos", () => {
    const html = render();
    expect(html).toMatch(/^<a [^>]*aria-label="Ver detalles del BMW i4"[^>]*><article /);
    expect(html.match(/769\u00a0€\/mes\*/g)).toHaveLength(2); // cuadrícula y lista: el CSS enseña una
    for (const part of ["544 CV", "18.200 km", "60.400\u00a0€", "IVA deducible", 'alt="Distintivo ambiental ECO"']) expect(html).toContain(part);
  });

  it("sin potencia, cuota, precio financiado ni distintivo no enseña rellenos", () => {
    const html = render({ power: undefined, monthlyPrice: undefined, financePrice: undefined, environmentalTag: "" });
    expect(html).not.toMatch(/undefined|Potencia|CV|\/mes|>0\u00a0€|distintivo/i);
  });
});
