import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { NAV_ITEMS } from "./nav-items";
import { NoScriptNav } from "./NoScriptNav";

// T-22f4 · AC-30 (specs/001-lebauto.md): sin JavaScript ni Invoker Commands, el pie enlaza las páginas del menú.
it("AC-30: los enlaces del menú están en el pie dentro de <noscript>", () => {
  const html = renderToStaticMarkup(createElement(NoScriptNav, { linkClassName: "min-h-11" }));
  expect(html).toMatch(/^<noscript><nav aria-label="Páginas del sitio"/);
  expect([...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual(NAV_ITEMS.map((item) => item.href));
});
