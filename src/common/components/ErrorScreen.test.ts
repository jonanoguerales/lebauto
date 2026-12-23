import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ErrorScreen } from "./ErrorScreen";

// T-22f2 (specs/001-lebauto.md, tras AC-18): página de error en español, con «Reintentar» y enlace al inicio.
describe("ErrorScreen (T-22f2)", () => {
  const html = renderToStaticMarkup(createElement(ErrorScreen, { retry: vi.fn() }));

  it("tiene un único h1 que puede recibir el foco", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*tabindex="-1"/i);
  });

  it("ofrece reintentar y volver al inicio", () => {
    expect(html).toMatch(/<button[^>]*type="button"[^>]*>Reintentar<\/button>/);
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Volver al inicio<\/a>/);
  });
});
