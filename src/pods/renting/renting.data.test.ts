import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { faqItems, featuredOffers, includedServices, processSteps } from "./renting.data";

// T-10a · AC-13 (specs/001-lebauto.md): la página de renting muestra ofertas destacadas, servicios incluidos,
// proceso y FAQ. No hay lógica pura (solo interpolación de texto); se comprueba la integridad del contenido.
describe("renting.data (AC-13)", () => {
  it("tiene las 4 ofertas destacadas con id único e imagen existente en public/", () => {
    expect(featuredOffers).toHaveLength(4);
    expect(new Set(featuredOffers.map((offer) => offer.id)).size).toBe(featuredOffers.length);
    for (const offer of featuredOffers) {
      expect(existsSync(join(process.cwd(), "public", offer.image))).toBe(true);
      expect(offer.fee).toBeGreaterThan(0);
      expect(offer.term).toBeGreaterThan(0);
    }
  });

  it("tiene 6 servicios, 3 pasos y 4 preguntas con texto", () => {
    expect(includedServices).toHaveLength(6);
    expect(processSteps).toHaveLength(3);
    expect(faqItems).toHaveLength(4);
    for (const item of faqItems) {
      expect(item.question.trim()).not.toBe("");
      expect(item.answer.trim()).not.toBe("");
    }
  });
});
