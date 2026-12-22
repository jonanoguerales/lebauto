import { describe, expect, it } from "vitest";
import {
  isRotationOn,
  nearestSlideIndex,
  nextRotationIndex,
  shouldAutoRotate,
  targetSlideIndex,
} from "./home.carousel";

// T-22b · AC-1 / AC-31 (specs/001-lebauto.md): carruseles de la portada con scroll nativo y testimonios que se
// pueden pausar (D-23, D-24, WCAG 2.2.2).
describe("nearestSlideIndex (AC-1)", () => {
  const offsets = [0, 320, 640, 960];

  it("AC-1: devuelve la diapositiva cuyo anclaje está más cerca del scroll", () => {
    expect(nearestSlideIndex(offsets, 0)).toBe(0);
    expect(nearestSlideIndex(offsets, 150)).toBe(0);
    expect(nearestSlideIndex(offsets, 170)).toBe(1);
    expect(nearestSlideIndex(offsets, 900)).toBe(3);
  });

  it("AC-1: sin diapositivas devuelve 0", () => {
    expect(nearestSlideIndex([], 200)).toBe(0);
  });
});

describe("targetSlideIndex (AC-1)", () => {
  const middle = { atStart: false, atEnd: false };

  it("AC-1: avanza y retrocede de una en una", () => {
    expect(targetSlideIndex(2, "next", 6, middle)).toBe(3);
    expect(targetSlideIndex(2, "previous", 6, middle)).toBe(1);
  });

  it("AC-1: en el final, «siguiente» vuelve a la primera", () => {
    expect(targetSlideIndex(4, "next", 6, { atStart: false, atEnd: true })).toBe(0);
  });

  it("AC-1: en el inicio, «anterior» va a la última", () => {
    expect(targetSlideIndex(0, "previous", 6, { atStart: true, atEnd: false })).toBe(5);
  });

  it("AC-1: no se sale del rango aunque el scroll no marque el extremo", () => {
    expect(targetSlideIndex(5, "next", 6, middle)).toBe(5);
    expect(targetSlideIndex(0, "previous", 6, middle)).toBe(0);
  });

  it("AC-1: con una sola diapositiva siempre es la 0", () => {
    expect(targetSlideIndex(0, "next", 1, { atStart: true, atEnd: true })).toBe(0);
  });
});

describe("nextRotationIndex (AC-1)", () => {
  it("AC-1: pasa al siguiente testimonio y vuelve al primero tras el último", () => {
    expect(nextRotationIndex(0, 3)).toBe(1);
    expect(nextRotationIndex(2, 3)).toBe(0);
    expect(nextRotationIndex(0, 0)).toBe(0);
  });
});

describe("shouldAutoRotate / isRotationOn (AC-1, D-24)", () => {
  const base = { choice: "auto" as const, reducedMotion: false, hovered: false, focusWithin: false, count: 3 };

  it("AC-1: rota sola por defecto", () => {
    expect(shouldAutoRotate(base)).toBe(true);
    expect(isRotationOn("auto", false)).toBe(true);
  });

  it("D-24: no rota con prefers-reduced-motion salvo que el usuario la reanude", () => {
    expect(shouldAutoRotate({ ...base, reducedMotion: true })).toBe(false);
    expect(isRotationOn("auto", true)).toBe(false);
    expect(shouldAutoRotate({ ...base, reducedMotion: true, choice: "playing" })).toBe(true);
  });

  it("WCAG 2.2.2: se detiene con el botón de pausa", () => {
    expect(shouldAutoRotate({ ...base, choice: "paused" })).toBe(false);
    expect(isRotationOn("paused", false)).toBe(false);
  });

  it("WCAG 2.2.2: se detiene con el ratón encima o el foco dentro", () => {
    expect(shouldAutoRotate({ ...base, hovered: true })).toBe(false);
    expect(shouldAutoRotate({ ...base, focusWithin: true })).toBe(false);
  });

  it("AC-1: con menos de dos testimonios no rota", () => {
    expect(shouldAutoRotate({ ...base, count: 1 })).toBe(false);
  });
});
