import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ChatStep } from "../chatbot.vm";
import { ChatAnswerBar } from "./ChatAnswerBar";
import { ChatMessages } from "./ChatMessages";
import { ChatPopupLoadError, ChatPopupSkeleton } from "./ChatPopupPlaceholder";

// T-22e2 · AC-19 (specs/001-lebauto.md): marcado accesible de la conversación, el campo y los avisos.
const noop = vi.fn();

describe("ChatMessages (AC-19)", () => {
  const html = renderToStaticMarkup(
    createElement(ChatMessages, {
      ref: null,
      disabled: false,
      onOptionClick: noop,
      messages: [
        { id: "1", sender: "bot", text: "Primera pregunta" },
        { id: "2", sender: "user", text: "Renting" },
        { id: "3", sender: "bot", text: "Segunda pregunta", buttons: [{ label: "Volver", nextStepId: "start" }] },
      ],
    }),
  );

  it("es un registro con nombre que se recorre con el teclado", () => {
    expect(html).toMatch(/^<div[^>]*role="log"/);
    expect(html).toMatch(/^<div[^>]*aria-label="Conversación con Lebi"/);
    expect(html).toMatch(/^<div[^>]*tabindex="0"/i);
  });

  it("dice con texto quién habla y marca como pregunta actual solo el último mensaje de Lebi", () => {
    expect(html).toContain('<span class="sr-only">Lebi: </span>Primera pregunta');
    expect(html).toContain('<span class="sr-only">Tú: </span>Renting');
    expect(html.match(/id="chatbot-current-question"/g)).toHaveLength(1);
    expect(html).toMatch(/id="chatbot-current-question"[^>]*><span class="sr-only">Lebi: <\/span>Segunda pregunta/);
  });
});

describe("ChatAnswerBar (AC-19, D-21)", () => {
  const step: ChatStep = { id: "sellCar_askContactInfo", message: "", isUserInput: true, inputType: "email" };
  const render = (error: string | null, isInvalid = error !== null) =>
    renderToStaticMarkup(
      createElement(ChatAnswerBar, {
        step, error, isInvalid, value: "", isPending: false, isSubmitDisabled: false, canGoBack: true,
        onChange: noop, onInvalid: noop, onSubmit: noop, onGoBack: noop,
      }),
    );

  it("asocia el error al campo y lo anuncia", () => {
    const html = render("Email inválido.");
    const input = html.match(/<input[^>]*>/)?.[0] ?? "";
    expect(html).toMatch(/<div id="chatbot-field-error" role="alert"[^>]*><p[^>]*>Email inválido\.<\/p>/);
    expect(input).toContain('aria-invalid="true"');
    expect(input).toContain('aria-describedby="chatbot-field-error"');
  });

  it("T-22f2: un fallo de envío se anuncia sin dar por inválido lo que se escribió", () => {
    const input = render("No hemos recibido respuesta.", false).match(/<input[^>]*>/)?.[0] ?? "";
    expect(input).toContain('aria-invalid="false"');
    expect(input).toContain('aria-describedby="chatbot-field-error"');
  });

  it("sin error, la región de aviso ya está en la página y el campo no la referencia", () => {
    const html = render(null);
    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-invalid="false"');
    expect(html).toContain('aria-label="Tu email"');
    expect(html).not.toContain("aria-describedby");
  });
});

describe("título del popup (D-20)", () => {
  it("el skeleton no añade encabezados y el aviso de error, que no es modal, usa un h2", () => {
    expect(renderToStaticMarkup(createElement(ChatPopupSkeleton))).not.toMatch(/<h\d/);
    expect(renderToStaticMarkup(createElement(ChatPopupLoadError, { onClose: noop }))).toMatch(/<h2[^>]*>.*Agente Virtual Lebi<\/h2>/);
  });
});
