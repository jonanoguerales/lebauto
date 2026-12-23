import { describe, expect, it } from "vitest";
import { chatFocusTarget, isBackdropClick, isFollowing } from "./chatbot.dialog";

// T-22e2 · AC-19 (specs/001-lebauto.md): el foco no se pierde al contestar; pasa al control principal del paso nuevo.
describe("chatFocusTarget (AC-19)", () => {
  const step = { hasField: false, hasOption: false, hasBack: true, opensKeyboard: false };

  it("en un paso con opciones, la primera opción", () => {
    expect(chatFocusTarget({ ...step, hasOption: true })).toBe("option");
    expect(chatFocusTarget({ ...step, hasOption: true, opensKeyboard: true })).toBe("option");
  });

  it("en un paso con texto, el campo; en táctil, la conversación para no abrir el teclado sin pedirlo", () => {
    expect(chatFocusTarget({ ...step, hasField: true })).toBe("field");
    expect(chatFocusTarget({ ...step, hasField: true, opensKeyboard: true })).toBe("log");
  });

  it("sin campo ni opciones (error del flujo), «Atrás» y, si tampoco está, la conversación", () => {
    expect(chatFocusTarget(step)).toBe("back");
    expect(chatFocusTarget({ ...step, hasBack: false })).toBe("log");
  });
});

// T-24b · AC-21: la conversación baja con la respuesta solo si la persona está abajo.
describe("isFollowing (AC-21)", () => {
  const log = (scrollTop: number) => ({ scrollTop, scrollHeight: 1000, clientHeight: 400 });

  it("deja de seguir al subir y vuelve al llegar abajo", () => {
    expect(isFollowing(true, log(500), 600)).toBe(false);
    expect(isFollowing(false, log(550), 500)).toBe(false);
    expect(isFollowing(false, log(590), 550)).toBe(true);
  });

  it("bajar a medias, como en un desplazamiento suave, no lo cambia", () => {
    expect(isFollowing(true, log(300), 200)).toBe(true);
  });
});

// T-20c y T-22e2 · AC-19: cierre por el fondo donde no hay `closedby`.
describe("isBackdropClick (AC-19)", () => {
  const box = { top: 100, right: 500, bottom: 600, left: 100 };
  const outside = { clientX: 50, clientY: 300 };
  const inside = { clientX: 300, clientY: 300 };

  it("se cierra al pulsar y soltar sobre el fondo", () => {
    expect(isBackdropClick(true, outside, box)).toBe(true);
    expect(isBackdropClick(true, { clientX: 300, clientY: 601 }, box)).toBe(true);
  });

  it("no se cierra al pulsar dentro y soltar en el fondo (seleccionar texto), ni al revés", () => {
    expect(isBackdropClick(false, outside, box)).toBe(false);
    expect(isBackdropClick(true, inside, box)).toBe(false);
  });

  it("no se cierra con clics dentro del chat", () => {
    expect(isBackdropClick(false, inside, box)).toBe(false);
  });
});
