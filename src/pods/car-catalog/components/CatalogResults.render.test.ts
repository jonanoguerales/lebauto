import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CatalogNavigationContext, CatalogUiContext } from "../car-catalog.hooks";
import { CatalogResults } from "./CatalogResults";
import { FiltersDialog } from "./FiltersDialog";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(), useRouter: () => ({}) }));

const ui = { view: "list" as const, setView: () => {}, filtersOpen: false, setFiltersOpen: () => {} };
// Los hijos van como tercer argumento de createElement (regla `react/no-children-prop`).
const results = { pagination: "PAGINAS", skeleton: "SKELETON" } as ComponentProps<typeof CatalogResults>;
const renderResults = (isPending: boolean) =>
  renderToStaticMarkup(
    createElement(
      CatalogUiContext,
      { value: ui },
      createElement(
        CatalogNavigationContext,
        { value: { search: "", isPending, update: () => {} } },
        createElement(CatalogResults, results, "COCHES"),
      ),
    ),
  );

// T-22f4 · AC-8 (specs/001-lebauto.md): estado de carga del listado al cambiar un filtro o el orden.
describe("CatalogResults (AC-8)", () => {
  it("AC-8: en reposo el listado se puede usar y no hay skeleton", () => {
    const html = renderResults(false);
    expect(html).toContain('aria-busy="false"');
    expect(html).not.toMatch(/SKELETON|inert/);
  });

  it("AC-8: mientras carga, la zona del listado está ocupada y la paginación queda fuera del skeleton", () => {
    const html = renderResults(true);
    expect(html).toMatch(/aria-busy="true"[^>]*><div inert=""[^>]*>COCHES<\/div><div aria-hidden="true"[^>]*>SKELETON<\/div><\/div>/);
    expect(html).toMatch(/<\/div><div inert="">PAGINAS<\/div><\/div>$/);
  });
});

// T-22f4 · AC-4 y D-20: el panel de filtros toma su nombre de un título que existe.
describe("FiltersDialog (AC-4)", () => {
  const render = (open: boolean) => {
    const props = { open, onClose: () => {}, total: 3, pending: false } as ComponentProps<typeof FiltersDialog>;
    return renderToStaticMarkup(createElement(FiltersDialog, props));
  };

  it("AC-4: abierto se llama «Filtros»; cerrado no apunta a un título que no está", () => {
    const id = render(true).match(/^<dialog[^>]*aria-labelledby="([^"]+)"/)?.[1];
    expect(render(true)).toMatch(new RegExp(`<h2 id="${id}"[^>]*>Filtros</h2>`));
    expect(render(false)).not.toContain("aria-labelledby");
  });
});
