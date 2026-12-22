import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MobileMenuDialog } from "./MobileMenuDialog";

// T-20b · AC-30 y D-20 (specs/001-lebauto.md): el panel del menú móvil está en el HTML del servidor como
// <dialog> con nombre accesible, botón de cerrar y los mismos enlaces; la página actual lleva aria-current.
const render = (pathname: string) =>
  renderToStaticMarkup(
    createElement(MobileMenuDialog, {
      id: "mobile-menu",
      state: "closed",
      pathname,
      logo: null,
      returnFocusTo: { current: null },
      onRequestClose: () => {},
      onClosed: () => {},
    }),
  );

describe("MobileMenuDialog (AC-30, D-20)", () => {
  it("es un <dialog> cerrado con nombre accesible", () => {
    const html = render("/");
    expect(html).toMatch(/^<dialog id="mobile-menu" aria-labelledby="mobile-menu-title" data-state="closed"/);
    // Atributos de la etiqueta de apertura sin sus valores: no lleva `open` (el panel se abre con showModal()).
    const attributes = html.slice(0, html.indexOf(">")).replace(/="[^"]*"/g, "").split(/\s+/);
    expect(attributes).not.toContain("open");
    expect(html).toContain('id="mobile-menu-title"');
    expect(html).toContain('aria-label="Cerrar menú"');
  });

  it("enlaza las mismas rutas que el navbar", () => {
    const hrefs = [...render("/").matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1]);
    expect(hrefs).toEqual(["/", "/coches-segunda-mano", "/cargadores", "/gestion-de-venta", "/renting", "/contacto"]);
  });

  it("marca solo la página actual con aria-current", () => {
    const html = render("/renting");
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="page"[^>]*href="\/renting"|href="\/renting"[^>]*aria-current="page"/);
  });
});
