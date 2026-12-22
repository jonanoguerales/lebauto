import { describe, expect, it } from "vitest";
import { filtersButtonLabel } from "./CatalogToolbar";

// T-22d1 · AC-4: el botón «Abrir filtros» del móvil dice en su nombre accesible cuántos filtros hay activos.
describe("filtersButtonLabel (AC-4)", () => {
  it("AC-4: sin filtros activos, solo la acción", () => {
    expect(filtersButtonLabel(0)).toBe("Abrir filtros");
  });

  it("AC-4: con filtros, el número en singular o plural", () => {
    expect(filtersButtonLabel(1)).toBe("Abrir filtros (1 activo)");
    expect(filtersButtonLabel(3)).toBe("Abrir filtros (3 activos)");
  });
});
