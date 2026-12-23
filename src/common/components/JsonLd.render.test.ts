import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JsonLd } from "./JsonLd";

// T-23 · AC-37 (specs/001-lebauto.md).
describe("JsonLd (AC-37)", () => {
  it("escapa «<» para que un texto no pueda cerrar el script, y sigue siendo el mismo JSON", () => {
    const name = "</script><script>alert(1)</script>";
    const html = renderToStaticMarkup(createElement(JsonLd, { data: { "@type": "Car", name, color: undefined } }));
    const json = html.replace(/^<script type="application\/ld\+json">/, "").replace(/<\/script>$/, "");
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ "@context": "https://schema.org", "@type": "Car", name });
  });
});
