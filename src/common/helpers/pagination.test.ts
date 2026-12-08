import { describe, expect, it } from "vitest";
import { getPageItems } from "./pagination";

// T-14b · AC-6: números de la paginación del catálogo (mismo criterio que el antiguo componente Pagination).
describe("getPageItems", () => {
  it("AC-6: todas las páginas si caben", () => {
    expect(getPageItems(1, 1)).toEqual([1]);
    expect(getPageItems(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("AC-6: al principio, en medio y al final con «…» en los saltos", () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, "ellipsis", 10]);
    expect(getPageItems(3, 10)).toEqual([1, 2, 3, 4, "ellipsis", 10]);
    expect(getPageItems(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    expect(getPageItems(8, 10)).toEqual([1, "ellipsis", 7, 8, 9, 10]);
    expect(getPageItems(10, 10)).toEqual([1, "ellipsis", 7, 8, 9, 10]);
  });
});
