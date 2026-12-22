import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyRangeBound } from "@/common/hooks/useDebouncedRange";
import {
  getRangeFilters,
  rangeFilterHandlers,
  visibleRangeError,
  type RangeFieldError,
  type RangeFilterName,
} from "./carFilterRanges";
import { getActiveFilters, PRICE_RANGE_DEFAULT } from "../car-catalog.filters";

// AC-4: rangos de precio, año y km del catálogo. Mismos textos, valores por defecto y correcciones que los
// antiguos usePriceDebounce, useYearDebounce y useKmDebounce; desde T-20e el aviso es un error junto al campo, no
// un toast.
const CURRENT_YEAR = 2026;

const cases: {
  name: RangeFilterName;
  keys: [string, string];
  fallback: [number, number];
  minMessage: string;
  maxMessage: string;
}[] = [
  {
    name: "price",
    keys: ["minPrice", "maxPrice"],
    fallback: [0, 1000000],
    minMessage: "El precio mínimo no puede ser mayor que el precio máximo.",
    maxMessage: "El precio máximo no puede ser menor que el precio mínimo.",
  },
  {
    name: "year",
    keys: ["minYear", "maxYear"],
    fallback: [1990, CURRENT_YEAR],
    minMessage: "El año mínimo no puede ser mayor que el año máximo.",
    maxMessage: "El año máximo no puede ser menor que el año mínimo.",
  },
  {
    name: "km",
    keys: ["minKm", "maxKm"],
    fallback: [0, 500000],
    minMessage: "Los kilómetros mínimos no pueden ser mayores que los kilómetros máximos.",
    maxMessage: "Los kilómetros máximos no pueden ser menores que los kilómetros mínimos.",
  },
];

describe.each(cases)("filtro de rango $name (AC-4)", ({ name, keys, fallback, minMessage, maxMessage }) => {
  const setFilter = vi.fn();
  const setMin = vi.fn();
  const setMax = vi.fn();
  const onInvalid = vi.fn();
  const state = (min: string, max: string) => ({
    min,
    max,
    setMin,
    setMax,
    ...rangeFilterHandlers(getRangeFilters(CURRENT_YEAR)[name], { min, max }, setFilter, onInvalid),
  });

  beforeEach(() => vi.clearAllMocks());

  it("AC-4: min > max: error del mínimo con el texto exacto, filtro al máximo y campo mínimo corregido", () => {
    applyRangeBound("min", "3000", state("3000", "2000"));
    expect(onInvalid).toHaveBeenCalledWith({ bound: "min", value: "2000", message: minMessage });
    expect(setFilter).toHaveBeenCalledWith(keys[0], 2000);
    expect(setMin).toHaveBeenCalledWith("2000");
  });

  it("AC-4: max < min: error del máximo con el texto exacto, filtro al mínimo y campo máximo corregido", () => {
    applyRangeBound("max", "1000", state("2000", "1000"));
    expect(onInvalid).toHaveBeenCalledWith({ bound: "max", value: "2000", message: maxMessage });
    expect(setFilter).toHaveBeenCalledWith(keys[1], 2000);
    expect(setMax).toHaveBeenCalledWith("2000");
  });

  it("AC-4: campos vacíos: aplica los valores por defecto sin error", () => {
    applyRangeBound("min", "", state("", ""));
    applyRangeBound("max", "", state("", ""));
    expect(onInvalid).not.toHaveBeenCalled();
    expect(setFilter).toHaveBeenNthCalledWith(1, keys[0], fallback[0]);
    expect(setFilter).toHaveBeenNthCalledWith(2, keys[1], fallback[1]);
  });
});

// T-14b · AC-4: un único precio máximo por defecto: el que se ve en el campo, el que se aplica al vaciarlo y el de
// la etiqueta de «Tu búsqueda» (antes el campo mostraba 100000 y se aplicaba 1000000).
describe("precio máximo por defecto", () => {
  it("AC-4: el campo, el valor al vaciarlo y la etiqueta usan el mismo y cubre todo el stock", () => {
    expect(PRICE_RANGE_DEFAULT).toEqual({ min: 0, max: 1_000_000 });
    expect(getRangeFilters(CURRENT_YEAR).price.fallback).toEqual(PRICE_RANGE_DEFAULT);
    expect(getActiveFilters({ minPrice: 5000 }, {}, CURRENT_YEAR)).toEqual([
      { type: "price", value: "Precio: 5000€ - 1000000€" },
    ]);
  });

  it("AC-4: vaciar el máximo aplica el mismo valor que muestra el campo", () => {
    const setFilter = vi.fn();
    const handlers = rangeFilterHandlers(getRangeFilters(CURRENT_YEAR).price, { min: "0", max: "" }, setFilter, vi.fn());
    applyRangeBound("max", "", { min: "0", max: "", setMin: vi.fn(), setMax: vi.fn(), ...handlers });
    expect(setFilter).toHaveBeenCalledWith("maxPrice", PRICE_RANGE_DEFAULT.max);
  });
});

// T-20e · AC-4: el error de rango se ve junto al campo corregido mientras conserva el valor de la corrección.
describe("visibleRangeError (AC-4)", () => {
  const error: RangeFieldError = { bound: "min", value: "2000", message: "El precio mínimo no puede ser mayor que el precio máximo." };

  it("AC-4: sin error no hay nada que mostrar", () => {
    expect(visibleRangeError(null, { min: "2000", max: "2000" })).toBeNull();
  });

  it("AC-4: se ve mientras el campo corregido conserva el valor de la corrección", () => {
    expect(visibleRangeError(error, { min: "2000", max: "2000" })).toBe(error);
  });

  it("AC-4: desaparece al editar el campo o cuando la URL lo devuelve a otro valor (limpiar filtros)", () => {
    expect(visibleRangeError(error, { min: "20005", max: "2000" })).toBeNull();
    expect(visibleRangeError(error, { min: "0", max: "1000000" })).toBeNull();
  });
});
