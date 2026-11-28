import { describe, expect, it } from "vitest";
import type { Charger } from "@/lib/definitions";
import { mapChargerToCardData } from "./mapChargerToCardData";

// T-09 · AC-11 (specs/001-lebauto.md): la portada pinta la misma ChargerCard que /cargadores.
describe("mapChargerToCardData", () => {
  it("AC-11: adapta el Charger de la portada al contrato de ChargerCard", () => {
    const charger: Charger = {
      id: "ch1",
      name: "Commander 2",
      power_kw: 22,
      connector_type: "Tipo 2",
      price_eur: 1290,
      category: "community",
      slug: "wallbox-commander-2",
    };
    expect(mapChargerToCardData(charger)).toEqual({
      id: "ch1",
      slug: "wallbox-commander-2",
      name: "Commander 2",
      brand: undefined,
      powerKw: 22,
      connectorType: "Tipo 2",
      priceEur: 1290,
      installationCostEur: undefined,
      features: [],
      description: undefined,
      imageUrl: undefined,
      category: "community",
    });
  });

  it("AC-11: los null que devuelve Supabase pasan a undefined", () => {
    const fromDb = { id: "ch2", name: "Eve", power_kw: 7, connector_type: "Tipo 2", price_eur: 900,
      category: "home", brand: null, features: null, image_url: null } as unknown as Charger;
    expect(Object.values(mapChargerToCardData(fromDb))).not.toContain(null);
  });
});
