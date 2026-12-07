import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SortableHead } from "./SortableHead";
import type { SortState } from "@/common/helpers/sort";

// T-12d · AC-24, AC-25 y AC-26 (specs/001-lebauto.md): cabecera ordenable de las tablas del dashboard
// (MWG sortable-table: botón dentro del <th scope="col"> y aria-sort solo en la columna ordenada).
type Field = "name" | "price";
// `children` es obligatoria en las props; sin JSX (los tests son `.ts`) se pasa en ellas para que TypeScript
// lo acepte, como en charger-form.render.test.ts.
const render = (sort: SortState<Field>, field: Field, buttonClassName?: string) =>
  renderToStaticMarkup(
    // eslint-disable-next-line react/no-children-prop
    createElement(SortableHead<Field>, { sort, field, onSort: () => {}, className: "text-right", buttonClassName, children: "Nombre" }),
  );

describe("SortableHead (AC-24, AC-25, AC-26)", () => {
  it("pinta un botón nativo dentro de un <th scope=\"col\">", () => {
    const html = render({ field: null, direction: "asc" }, "name");
    expect(html).toMatch(/^<th[^>]*scope="col"[^>]*><button type="button" aria-description="Ordenable"/);
    // La clase del <th> sustituye a la alineación por defecto de TableHead (cn + tailwind-merge).
    expect(html).toContain("text-right");
    expect(html).not.toContain("text-left");
  });

  it("sin ordenar no lleva aria-sort ni flecha", () => {
    const html = render({ field: "price", direction: "asc" }, "name");
    expect(html).not.toContain("aria-sort");
    expect(html).not.toContain("<svg");
  });

  it("en la columna ordenada marca el sentido con aria-sort y una flecha decorativa", () => {
    const asc = render({ field: "name", direction: "asc" }, "name");
    expect(asc).toContain('aria-sort="ascending"');
    expect(asc).toContain("lucide-chevron-up");
    expect(asc).toContain('aria-hidden="true"');
    const desc = render({ field: "name", direction: "desc" }, "name");
    expect(desc).toContain('aria-sort="descending"');
    expect(desc).toContain("lucide-chevron-down");
  });

  it("añade al botón la disposición de cada tabla", () => {
    expect(render({ field: null, direction: "asc" }, "name", "flex items-center justify-end")).toContain(
      "w-full cursor-pointer rounded-sm [text-align:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring flex items-center justify-end",
    );
  });
});
