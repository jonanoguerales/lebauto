import { describe, expect, it } from "vitest";
import { applyChargerChange, filterAndSortChargers } from "./dashboard-chargers.table";
import type { Charger } from "./dashboard-chargers.vm";

// T-12c · AC-25 (specs/001-lebauto.md): listar cargadores en /dashboard/cargadores (búsqueda y orden).
const chargers: Charger[] = [
  { id: "1", name: "Wallbox Pro", brand: "Lebauto", power_kw: 22, connector_type: "Tipo 2", price_eur: 899, category: "business" },
  { id: "2", name: "eco Home", power_kw: 7.4, connector_type: "Schuko", price_eur: 399, category: "home" },
  { id: "3", name: "Comunidad Plus", brand: "Acme", power_kw: 11, connector_type: "CCS Combo 2", price_eur: 1299, category: "community" },
];
const ids = (list: Charger[]) => list.map((c) => c.id);

describe("filterAndSortChargers (AC-25)", () => {
  it("sin búsqueda ni orden devuelve la lista en su orden original", () => {
    expect(filterAndSortChargers(chargers, "", { field: null, direction: "asc" })).toEqual(chargers);
  });

  it("busca sin distinguir mayúsculas en nombre, marca, categoría y conector", () => {
    const none = { field: null, direction: "asc" } as const;
    expect(ids(filterAndSortChargers(chargers, "WALLBOX", none))).toEqual(["1"]);
    expect(ids(filterAndSortChargers(chargers, "acme", none))).toEqual(["3"]);
    expect(ids(filterAndSortChargers(chargers, "home", none))).toEqual(["2"]);
    expect(ids(filterAndSortChargers(chargers, "schuko", none))).toEqual(["2"]);
  });

  it("ordena el texto con el collator y los números como números", () => {
    expect(ids(filterAndSortChargers(chargers, "", { field: "name", direction: "asc" }))).toEqual(["3", "2", "1"]);
    expect(ids(filterAndSortChargers(chargers, "", { field: "power_kw", direction: "asc" }))).toEqual(["2", "3", "1"]);
    expect(ids(filterAndSortChargers(chargers, "", { field: "price_eur", direction: "desc" }))).toEqual(["3", "1", "2"]);
  });

  it("no muta la lista de entrada", () => {
    const input = [...chargers];
    filterAndSortChargers(input, "", { field: "power_kw", direction: "desc" });
    expect(input).toEqual(chargers);
  });
});

// T-15b · AC-25: la isla aplica el mismo cambio al estado optimista y al confirmado.
describe("applyChargerChange (T-15b AC-25)", () => {
  it("añade al final, sustituye por id y elimina por id sin mutar la lista", () => {
    const added = { ...chargers[0], id: "4", name: "Nuevo" };
    expect(ids(applyChargerChange(chargers, { type: "create", charger: added }))).toEqual(["1", "2", "3", "4"]);
    const edited = applyChargerChange(chargers, { type: "update", charger: { ...chargers[1], name: "Editado" } });
    expect(edited[1].name).toBe("Editado");
    expect(ids(applyChargerChange(chargers, { type: "delete", id: "2" }))).toEqual(["1", "3"]);
    expect(ids(chargers)).toEqual(["1", "2", "3"]);
  });
});
