import { describe, expect, it } from "vitest";
import { parseSort } from "./car-catalog.sort";

// T-07b · AC-5: órdenes del listado del catálogo (desde T-14b se aplican en Supabase: car-catalog.query.test.ts).
describe("parseSort", () => {
  it("AC-5: un valor desconocido o ausente es «más recientes»", () => {
    expect(parseSort("km-asc")).toBe("km-asc");
    expect(parseSort(null)).toBe("recent");
    expect(parseSort("precio")).toBe("recent");
  });
});
