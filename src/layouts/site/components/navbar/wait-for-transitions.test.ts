import { afterEach, describe, expect, it, vi } from "vitest";
import { waitForTransitions } from "./wait-for-transitions";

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
