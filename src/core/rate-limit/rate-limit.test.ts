import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit } from "./rate-limit";
import { getClientIp, isSameOrigin } from "./request-origin";

// T-24a · AC-21 (specs/001-lebauto.md): límite de peticiones y origen de /api/chat.
const LIMIT = { max: 2, windowMs: 60_000 };
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("checkRateLimit (AC-21)", () => {
  it("corta al pasar del máximo, dice cuánto esperar y vuelve a admitir al acabar la ventana", async () => {
    await checkRateLimit("a", LIMIT);
    await expect(checkRateLimit("a", LIMIT)).resolves.toMatchObject({ allowed: true });
    vi.advanceTimersByTime(15_000);
    await expect(checkRateLimit("a", LIMIT)).resolves.toEqual({ allowed: false, retryAfterSeconds: 45 });
    await expect(checkRateLimit("b", LIMIT)).resolves.toMatchObject({ allowed: true });
    vi.advanceTimersByTime(45_000);
    await expect(checkRateLimit("a", LIMIT)).resolves.toMatchObject({ allowed: true });
  });

  it("no crece sin fin: con el cupo lleno olvida la clave más antigua", async () => {
    vi.advanceTimersByTime(120_000);
    const once = { max: 1, windowMs: 60_000 };
    for (let i = 0; i < 5_001; i++) await checkRateLimit(`ip-${i}`, once);
    await expect(checkRateLimit("ip-5000", once)).resolves.toMatchObject({ allowed: false });
    await expect(checkRateLimit("ip-0", once)).resolves.toMatchObject({ allowed: true });
  });
});

describe("origen de la petición (AC-21)", () => {
  it.each([
    [{ origin: "https://lebauto.test", host: "lebauto.test" }, true],
    [{ origin: "https://lebauto.test", host: "interno:3000", "x-forwarded-host": "lebauto.test" }, true],
    [{ origin: "https://otra.test", host: "lebauto.test" }, false],
    [{ origin: "https://lebauto.test:8443", host: "lebauto.test" }, false],
    [{ origin: "http://localhost:3101", host: "localhost:3102" }, false],
    [{ origin: "http://localhost:3101", host: "localhost:3101" }, true],
    [{ origin: "null", host: "lebauto.test" }, false],
    [{ host: "lebauto.test" }, false],
  ])("%j → %s", (headers, expected) => {
    expect(isSameOrigin(new Headers(headers as Record<string, string>))).toBe(expected);
  });

  it("toma la IP de las cabeceras del proxy", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
    expect(getClientIp(new Headers())).toBe("desconocida");
  });
});
