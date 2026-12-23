import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));

const { Sidebar } = await import("./Sidebar");

// T-22g5 · AC-23 (specs/001-lebauto.md): el menú móvil cerrado no se alcanza con el tabulador ni con lector de pantalla.
describe("menú del dashboard (T-22g5 AC-23)", () => {
  const html = renderToStaticMarkup(createElement(Sidebar, { account: null }));

  it("cerrado, el panel está oculto (visibility) en móvil y visible en escritorio", () => {
    const panel = html.match(/<div[^>]*id="dashboard-menu"[^>]*>/)?.[0].match(/class="([^"]*)"/)?.[1].split(" ") ?? [];
    expect(panel).toEqual(expect.arrayContaining(["invisible", "md:visible"]));
    expect(panel).not.toContain("visible");
  });

  it("AC-36: cerrado no se anuncia como diálogo modal (en escritorio es una barra lateral)", () => {
    expect(html).not.toContain("aria-modal");
    expect(html).not.toContain('role="dialog"');
  });

  it("el botón dice a qué panel afecta y que está cerrado", () => {
    const button = html.match(/<button[^>]*>/)?.[0];
    expect(button).toContain('aria-label="Abrir menú"');
    expect(button).toContain('aria-expanded="false"');
    expect(button).toContain('aria-controls="dashboard-menu"');
  });
});
