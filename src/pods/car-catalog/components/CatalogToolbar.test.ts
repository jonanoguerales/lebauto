import { describe, expect, it } from "vitest";
import { filtersButtonLabel } from "./CatalogToolbar";

// T-22d1 · D-20 (la spec no tiene un AC de nombres accesibles): el botón «Abrir filtros» del móvil
// dice en su nombre accesible cuántos filtros hay activos.
describe("filtersButtonLabel (D-20)", () => {
  it("sin filtros activos, solo la acción", () => {
    expect(filtersButtonLabel(0)).toBe("Abrir filtros");
  });

  it("con filtros, el número en singular o plural", () => {
    expect(filtersButtonLabel(1)).toBe("Abrir filtros (1 activo)");
    expect(filtersButtonLabel(3)).toBe("Abrir filtros (3 activos)");
  });
});
