import type { NumberFilterKey } from "../car-catalog.vm";
import { PRICE_RANGE_DEFAULT } from "../car-catalog.filters";
import type { RangeBound, RangeHandlers } from "@/common/hooks/useDebouncedRange";

// Configuración de dominio de los filtros de rango del catálogo (claves, valores por defecto y mensajes de error).
// El hook genérico está en common/hooks/useDebouncedRange.
export type RangeFilterName = "price" | "year" | "km";

interface RangeFilterConfig {
  keys: Record<RangeBound, NumberFilterKey>;
  fallback: Record<RangeBound, number>;
  messages: Record<RangeBound, string>;
}

export function getRangeFilters(currentYear: number): Record<RangeFilterName, RangeFilterConfig> {
  return {
    price: {
      keys: { min: "minPrice", max: "maxPrice" },
      fallback: PRICE_RANGE_DEFAULT,
      messages: {
        min: "El precio mínimo no puede ser mayor que el precio máximo.",
        max: "El precio máximo no puede ser menor que el precio mínimo.",
      },
    },
    year: {
      keys: { min: "minYear", max: "maxYear" },
      fallback: { min: 1990, max: currentYear },
      messages: {
        min: "El año mínimo no puede ser mayor que el año máximo.",
        max: "El año máximo no puede ser menor que el año mínimo.",
      },
    },
    km: {
      keys: { min: "minKm", max: "maxKm" },
      fallback: { min: 0, max: 500000 },
      messages: {
        min: "Los kilómetros mínimos no pueden ser mayores que los kilómetros máximos.",
        max: "Los kilómetros máximos no pueden ser menores que los kilómetros mínimos.",
      },
    },
  };
}

/** Error de un rango: qué extremo se corrigió, con qué valor quedó el campo y el mensaje para el usuario. */
export interface RangeFieldError {
  bound: RangeBound;
  value: string;
  message: string;
}

/**
 * Conecta un filtro de rango con los filtros de la URL y con el error de rango inválido, que se muestra junto al
 * campo (antes era un toast). `value` es el valor con el que queda el campo corregido: el del otro extremo.
 */
export function rangeFilterHandlers(
  config: RangeFilterConfig,
  draft: Record<RangeBound, string>,
  setFilter: (key: NumberFilterKey, value: number) => void,
  onInvalid: (error: RangeFieldError) => void,
): RangeHandlers {
  return {
    fallback: config.fallback,
    onCommit: (bound, value) => setFilter(config.keys[bound], value),
    onInvalid: (bound) =>
      onInvalid({ bound, value: bound === "min" ? draft.max : draft.min, message: config.messages[bound] }),
  };
}

/**
 * El error solo se ve mientras el campo conserva el valor corregido: desaparece al editarlo o cuando la URL lo
 * cambia (quitar el filtro o «Eliminar filtros»).
 */
export function visibleRangeError(
  error: RangeFieldError | null,
  draft: Record<RangeBound, string>,
): RangeFieldError | null {
  return error && draft[error.bound] === error.value ? error : null;
}
