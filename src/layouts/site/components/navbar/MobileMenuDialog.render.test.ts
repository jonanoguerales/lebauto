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
      onOpenedWithoutScript: () => {},
    }),
  );

describe("MobileMenuDialog (AC-30, D-20)", () => {
  it("es un <dialog> cerrado con nombre accesible", () => {
    const html = render("/");
    expect(html).toMatch(/^<dialog id="mobile-menu" aria-labelledby="mobile-menu-title" data-state="closed"/);
    // Atributos de la etiqueta de apertura sin sus valores: no lleva `open` (el panel se abre con showModal()).
    const attributes = html.slice(0, html.indexOf(">")).replace(/="[^"]*"/g, "").split(/\s+/);
    expect(attributes).not.toContain("open");
    expect(html).toMatch(/<h1 id="mobile-menu-title"[^>]*>Navegación<\/h1>/);
    expect(html).toContain('aria-label="Cerrar menú"');
  });

  it("enlaza las mismas rutas que el navbar", () => {
    const hrefs = [...render("/").matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1]);
    expect(hrefs).toEqual(["/", "/coches-segunda-mano", "/cargadores", "/gestion-de-venta", "/renting", "/contacto"]);
  });

  // T-22c · AC-30: sin JavaScript el botón de cerrar usa Invoker Commands sobre el propio <dialog>.
  it("el botón de cerrar lleva command=\"close\" sobre el diálogo", () => {
    expect(render("/")).toMatch(/<button type="button" command="close" commandfor="mobile-menu" autofocus="" aria-label="Cerrar menú"/);
  });

  // T-22c · AC-30: cada enlace lleva el indicador de navegación en curso, oculto y decorativo hasta que se pulsa.
  it("cada enlace lleva un indicador de navegación oculto", () => {
    const html = render("/");
    const hints = html.match(/<a [^>]*>[^<]*<span aria-hidden="true" class="[^"]*invisible[^"]*"/g) ?? [];
    expect(hints).toHaveLength(6);
  });

  // T-22f4 · AC-30 y D-24: «cargando» es una barra bajo el enlace y la página actual, un punto: se distinguen sin movimiento.
  it("el indicador de navegación no tiene la forma del punto de la página actual", () => {
    const html = render("/renting");
    expect(html.match(/invisible absolute[^"]*inset-x-0[^"]*h-0\.5/g)).toHaveLength(6);
    expect(html).not.toMatch(/invisible absolute[^"]*size-2\.5/);
  });

  it("marca solo la página actual con aria-current", () => {
    const html = render("/renting");
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="page"[^>]*href="\/renting"|href="\/renting"[^>]*aria-current="page"/);
  });
});
