import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChargerDetailView } from "./charger-detail.component";
import type { ChargerDetail } from "./charger-detail.vm";

// T-22e3 · AC-12 (specs/001-lebauto.md): números de la ficha en formato español y sin «0» sueltos.
const charger: ChargerDetail = {
  name: "Pulsar Plus",
  category: "home",
  features: [],
  priceEur: 699,
  powerKw: 7.4,
  connectorType: "Tipo 2",
  efficiency: 97.5,
  weightKg: 1.2,
  warrantyYears: 1,
};
const render = (overrides: Partial<ChargerDetail> = {}) =>
  renderToStaticMarkup(createElement(ChargerDetailView, { charger: { ...charger, ...overrides } }));

describe("ChargerDetailView (AC-12)", () => {
  it("potencia, eficiencia y peso con coma decimal, y la garantía de un año en singular", () => {
    const html = render();
    for (const text of ["7,4 kW", "97,5%", "1,2 kg", "1 año<"]) expect(html).toContain(text);
    expect(render({ warrantyYears: 3 })).toContain("3 años");
  });

  it("precio e instalación con el «€» unido al número", () => {
    const html = render({ priceEur: 1299, installationCostEur: 12500 });
    expect(html).toContain("1299\u00a0€");
    expect(html).toContain("12.500\u00a0€");
  });

  it("un 0 guardado oculta la fila en vez de pintar «0»", () => {
    const html = render({ efficiency: 0, weightKg: 0, warrantyYears: 0 });
    expect(html).not.toMatch(/Eficiencia|Peso|Garantía/);
    expect(html).not.toMatch(/>0</);
  });
});
