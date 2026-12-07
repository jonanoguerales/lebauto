import { describe, expect, it } from "vitest";
import { nextSort, sortByField, type SortState } from "./sort";

// T-12d · AC-24, AC-25 y AC-26 (specs/001-lebauto.md): orden por columnas de las tablas del dashboard
// (vehículos, cargadores y características).
interface Row {
  id: string;
  name: string;
  price: number;
  tag?: string | number;
}
const rows: Row[] = [
  { id: "1", name: "Bravo", price: 300, tag: "x" },
  { id: "2", name: "alfa", price: 100, tag: 1 },
  { id: "3", name: "Charlie", price: 200 },
];
const ids = (list: Row[]) => list.map((row) => row.id);

describe("nextSort (AC-24, AC-25, AC-26)", () => {
  it("un campo nuevo empieza en ascendente y repetirlo alterna el sentido", () => {
    const first = nextSort<keyof Row>({ field: null, direction: "desc" }, "name");
    expect(first).toEqual({ field: "name", direction: "asc" });
    expect(nextSort(first, "name")).toEqual({ field: "name", direction: "desc" });
    expect(nextSort<keyof Row>({ field: "name", direction: "desc" }, "name")).toEqual({ field: "name", direction: "asc" });
    expect(nextSort<keyof Row>({ field: "name", direction: "desc" }, "price")).toEqual({ field: "price", direction: "asc" });
  });
});

describe("sortByField (AC-24, AC-25, AC-26)", () => {
  it("sin campo conserva el orden y devuelve una copia", () => {
    const result = sortByField(rows, { field: null, direction: "asc" });
    expect(result).toEqual(rows);
    expect(result).not.toBe(rows);
  });

  it("ordena el texto con el collator (sin distinguir mayúsculas al comparar letras)", () => {
    expect(ids(sortByField(rows, { field: "name", direction: "asc" }))).toEqual(["2", "1", "3"]);
    expect(ids(sortByField(rows, { field: "name", direction: "desc" }))).toEqual(["3", "1", "2"]);
  });

  it("ordena los números como números", () => {
    expect(ids(sortByField(rows, { field: "price", direction: "asc" }))).toEqual(["2", "3", "1"]);
    expect(ids(sortByField(rows, { field: "price", direction: "desc" }))).toEqual(["1", "3", "2"]);
  });

  it("con valores de distinto tipo o vacíos no cambia su orden relativo", () => {
    const sort: SortState<keyof Row> = { field: "tag", direction: "asc" };
    expect(ids(sortByField(rows, sort))).toEqual(["1", "2", "3"]);
  });

  it("no muta la lista de entrada", () => {
    const input = [...rows];
    sortByField(input, { field: "price", direction: "asc" });
    expect(input).toEqual(rows);
  });
});
