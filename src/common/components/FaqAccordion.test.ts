import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FaqAccordion } from "./FaqAccordion";

// T-22e3 · AC-13, AC-14 (specs/001-lebauto.md): las FAQ de /renting y /contacto se abren y se leen sin JavaScript.
describe("FaqAccordion (AC-13, AC-14)", () => {
  const html = renderToStaticMarkup(
    createElement(FaqAccordion, {
      name: "faq",
      items: [
        { question: "¿Uno?", answer: "Respuesta uno." },
        { question: "¿Dos?", answer: "Respuesta dos." },
      ],
    }),
  );

  it("cada pregunta es un <details> cerrado del mismo grupo, con la respuesta en el HTML", () => {
    expect(html.match(/<details name="faq"/g)).toHaveLength(2);
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html).toContain("Respuesta uno.");
    expect(html).toContain("Respuesta dos.");
  });

  it("no mete encabezados dentro de <summary> y el icono es decorativo", () => {
    expect(html).not.toMatch(/<h[1-6]/);
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(2);
  });
});
