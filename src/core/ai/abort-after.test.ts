import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { abortAfter } from "./abort-after";

// T-24b · AC-21 (specs/001-lebauto.md): tiempo límite de las peticiones a la IA, sin temporizadores olvidados.
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it("AC-21: se aborta al pasar el tiempo, salvo que se pare el temporizador", () => {
  const late = abortAfter(100);
  const stopped = abortAfter(100);
  stopped.clearTimer();
  vi.advanceTimersByTime(100);
  expect(late.signal.aborted).toBe(true);
  expect(stopped.signal.aborted).toBe(false);
});

it("AC-21: si se aborta la señal padre, antes o después, no queda ningún temporizador", () => {
  const parent = new AbortController();
  const before = abortAfter(100, parent.signal);
  parent.abort();
  const after = abortAfter(100, parent.signal);
  expect([before.signal.aborted, after.signal.aborted]).toEqual([true, true]);
  expect(vi.getTimerCount()).toBe(0);
});
