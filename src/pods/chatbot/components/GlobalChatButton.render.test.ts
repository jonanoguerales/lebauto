import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GlobalChatButton from "./GlobalChatButton";
import { ChatPopupSkeleton } from "./ChatPopupPlaceholder";

// T-20c · AC-19, D-20, D-22 y D-23 (specs/001-lebauto.md): en el HTML de la primera carga solo va el botón
// flotante (el popup llega en un chunk aparte al abrir) y el skeleton de carga es decorativo.
describe("GlobalChatButton (AC-19, D-20, D-23)", () => {
  const html = renderToStaticMarkup(createElement(GlobalChatButton));

  it("pinta el botón con nombre accesible, estado cerrado y 44 px", () => {
    const button = html.match(/<button[^>]*>/)?.[0] ?? "";
    expect(button).toContain('aria-label="Abrir chat de agente virtual"');
    expect(button).toContain('aria-haspopup="dialog"');
    expect(button).toContain('aria-expanded="false"');
    expect(button).toContain("size-11");
    // aria-controls solo cuando el diálogo existe (abierto).
    expect(button).not.toContain("aria-controls");
  });

  it("no hay popup ni diálogo en el HTML de la primera carga", () => {
    expect(html).not.toContain("<dialog");
    expect(html).not.toContain("¡Hola! Soy Lebi");
  });
});

describe("ChatPopupSkeleton (D-22)", () => {
  it("es decorativo: oculto a lectores de pantalla y sin controles enfocables", () => {
    const html = renderToStaticMarkup(createElement(ChatPopupSkeleton));
    expect(html).toMatch(/^<div aria-hidden="true">/);
    expect(html).not.toMatch(/<(button|a|input)\b/);
    expect(html).toContain("motion-safe:animate-pulse");
  });
});
