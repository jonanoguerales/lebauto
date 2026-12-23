import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ScrollCarousel } from "./ScrollCarousel";

// T-22f4 · AC-1 y D-20 (specs/001-lebauto.md): como cuadrícula de escritorio no se anuncia como carrusel.
const items = Array.from({ length: 8 }, (_, id) => ({ id, content: `Tarjeta ${id}` }));
const render = (desktopGrid: boolean) =>
  renderToStaticMarkup(createElement(ScrollCarousel, { label: "Coches", items, slideClassName: "", desktopGrid }));

describe("ScrollCarousel (AC-1)", () => {
  it("con cuadrícula de escritorio, el HTML del servidor es una lista sin «1 de 8»", () => {
    const html = render(true);
    expect(html).not.toMatch(/aria-roledescription|1 de 8|tabindex/i);
    expect(html).toContain('role="list"');
    expect(html.match(/role="listitem"/g)).toHaveLength(8);
  });

  it("sin cuadrícula es un carrusel con su posición y se alcanza con el teclado", () => {
    const html = render(false);
    for (const part of ['aria-roledescription="carrusel"', 'aria-label="1 de 8"', 'tabindex="0"']) expect(html).toContain(part);
  });
});
