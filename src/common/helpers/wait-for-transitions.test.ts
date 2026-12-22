import { afterEach, describe, expect, it, vi } from "vitest";
import { canTransitionDisplay, closeTopLayer, supportsTopLayerExit, waitForTransitions } from "./wait-for-transitions";

// T-20b · AC-30 y D-24: el menú móvil se cierra cuando termina su animación de salida, enseguida si no hay
// animaciones (movimiento reducido) y como mucho tras el tiempo máximo.
const elementWith = (finished: Promise<unknown>[]) => ({
  getAnimations: vi.fn(() => finished.map((promise) => ({ finished: promise })) as unknown as Animation[]),
});

afterEach(() => {
  vi.useRealTimers();
});

describe("waitForTransitions (AC-30, D-24)", () => {
  it("sin animaciones se resuelve enseguida", async () => {
    const element = elementWith([]);
    await expect(waitForTransitions(element)).resolves.toBeUndefined();
    expect(element.getAnimations).toHaveBeenCalledWith({ subtree: true });
  });

  it("con `subtree: false` solo mira las animaciones del propio elemento (entrada del panel)", async () => {
    const element = elementWith([]);
    await waitForTransitions(element, { subtree: false });
    expect(element.getAnimations).toHaveBeenCalledWith({ subtree: false });
  });

  it("espera a todas las animaciones, aunque alguna se cancele", async () => {
    let done = false;
    let finish!: () => void;
    const slow = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const promise = waitForTransitions(elementWith([Promise.reject(new Error("cancelada")), slow])).then(() => {
      done = true;
    });
    await Promise.resolve();
    expect(done).toBe(false);
    finish();
    await promise;
    expect(done).toBe(true);
  });

  it("no espera más del máximo si una animación no termina", async () => {
    vi.useFakeTimers();
    const promise = waitForTransitions(elementWith([new Promise(() => {})]), { maxMs: 500 });
    await vi.advanceTimersByTimeAsync(500);
    await expect(promise).resolves.toBeUndefined();
  });
});

// T-20d · AC-9 y D-26: el visor de la galería se cierra con fundido también donde el navegador no anima la salida
// del top layer (alternativa de la guía `animate-to-from-top-layer`).
const cssWith = (supported: string[]) => ({ supports: (property: string) => supported.includes(property) }) as Pick<typeof CSS, "supports">;

// Documento falso: `transitions` dice si el `display: none` se retrasa (soporte real de la transición de display).
const docWith = (transitions: boolean) => {
  const style = { cssText: "", display: "block" };
  const probe = { style, remove: vi.fn() };
  return {
    body: { appendChild: vi.fn() },
    createElement: () => probe,
    defaultView: { getComputedStyle: () => ({ display: transitions ? "block" : style.display }) },
  } as unknown as Pick<Document, "createElement" | "body" | "defaultView">;
};

const ALL = ["transition-behavior", "overlay"];

describe("canTransitionDisplay / supportsTopLayerExit (T-20d AC-9, D-26)", () => {
  it("AC-9: Chrome (allow-discrete que funciona y overlay) anima la salida solo con CSS", () => {
    expect(canTransitionDisplay({ css: cssWith(ALL), doc: docWith(true) })).toBe(true);
    expect(supportsTopLayerExit({ css: cssWith(ALL), doc: docWith(true) })).toBe(true);
  });

  it("AC-9: Firefox acepta allow-discrete pero no transiciona display: necesita la alternativa", () => {
    expect(canTransitionDisplay({ css: cssWith(ALL), doc: docWith(false) })).toBe(false);
  });

  it("AC-9: sin `overlay` (Safari) también necesita la alternativa", () => {
    expect(supportsTopLayerExit({ css: cssWith(["transition-behavior"]), doc: docWith(true) })).toBe(false);
  });

  it("AC-9: sin DOM (servidor) no hay soporte", () => {
    expect(canTransitionDisplay({ css: cssWith(ALL), doc: undefined })).toBe(false);
  });
});

const fakeDialog = (finished: Promise<unknown>[] = []) => {
  const attributes = new Set<string>();
  const dialog = {
    open: true,
    getAnimations: vi.fn(() => finished.map((promise) => ({ finished: promise })) as unknown as Animation[]),
    hasAttribute: (name: string) => attributes.has(name),
    setAttribute: (name: string) => attributes.add(name),
    removeAttribute: (name: string) => attributes.delete(name),
    close: vi.fn(() => {
      dialog.open = false;
    }),
  };
  return dialog;
};

describe("closeTopLayer (T-20d AC-9, D-26)", () => {
  const unsupported = { css: cssWith([]), doc: docWith(false) };

  it("AC-9: con soporte cierra enseguida y la salida la anima el CSS", async () => {
    const dialog = fakeDialog();
    await closeTopLayer(dialog as unknown as HTMLDialogElement, { css: cssWith(ALL), doc: docWith(true) });
    expect(dialog.close).toHaveBeenCalledOnce();
    expect(dialog.getAnimations).not.toHaveBeenCalled();
  });

  it("AC-9: sin soporte marca data-closing y no cierra hasta que acaba la animación", async () => {
    let finish!: () => void;
    const dialog = fakeDialog([new Promise<void>((resolve) => { finish = resolve; })]);
    const promise = closeTopLayer(dialog as unknown as HTMLDialogElement, unsupported);
    await Promise.resolve();
    expect(dialog.hasAttribute("data-closing")).toBe(true);
    expect(dialog.close).not.toHaveBeenCalled();
    finish();
    await promise;
    expect(dialog.close).toHaveBeenCalledOnce();
    expect(dialog.hasAttribute("data-closing")).toBe(false);
  });

  it("AC-9: si se reabre durante la salida (se quita data-closing), no cierra", async () => {
    let finish!: () => void;
    const dialog = fakeDialog([new Promise<void>((resolve) => { finish = resolve; })]);
    const promise = closeTopLayer(dialog as unknown as HTMLDialogElement, unsupported);
    await Promise.resolve();
    dialog.removeAttribute("data-closing");
    finish();
    await promise;
    expect(dialog.close).not.toHaveBeenCalled();
  });

  it("AC-9: un diálogo ya cerrado no hace nada", async () => {
    const dialog = fakeDialog();
    dialog.open = false;
    await closeTopLayer(dialog as unknown as HTMLDialogElement, unsupported);
    expect(dialog.close).not.toHaveBeenCalled();
  });
});
