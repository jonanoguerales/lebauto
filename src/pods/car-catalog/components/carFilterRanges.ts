import type { FiltersData, NumberFilterKey } from "../car-catalog.vm";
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
 * campo (antes era un toast). `value` es el valor con el que queda el extremo corregido: el del otro extremo.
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
      // El valor corregido es el del otro extremo tal como queda en la URL (número normalizado).
      onInvalid({ bound, value: String(Number(bound === "min" ? draft.max : draft.min)), message: config.messages[bound] }),
  };
}

/** Valor de cada extremo según la URL (o el de por defecto): es el que muestran los campos mientras no se editan. */
export function rangeUrlValues(config: RangeFilterConfig, filters: FiltersData): Record<RangeBound, string> {
  return {
    min: String(filters[config.keys.min] || config.fallback.min),
    max: String(filters[config.keys.max] || config.fallback.max),
  };
}

/**
 * El error solo se ve mientras el extremo corregido conserva en la URL el valor de la corrección: desaparece cuando
 * la URL lo cambia, también desde fuera del panel («Limpiar filtros» del estado vacío, un enlace del menú). Al
 * editar el campo, RangeFilter borra el error.
 */
export function visibleRangeError(
  error: RangeFieldError | null,
  urlValues: Record<RangeBound, string>,
): RangeFieldError | null {
  return error && urlValues[error.bound] === error.value ? error : null;
}

/** Errores de rango del panel, en el orden en que aparecieron (el último es el más reciente). */
export type RangeErrors = Partial<Record<RangeFilterName, RangeFieldError>>;

/** Guarda (o borra, con `null`) el error de un rango y lo deja el último, como el más reciente. */
export function withRangeError(errors: RangeErrors, name: RangeFilterName, error: RangeFieldError | null): RangeErrors {
  const rest = { ...errors };
  delete rest[name];
  return error ? { ...rest, [name]: error } : rest;
}

/**
 * Texto de la región viva del panel de filtros: el error de rango más reciente de los que se ven ahora mismo (cada
 * error se anuncia una vez al aparecer, sin repetir los anteriores). Se deriva del estado (errores + URL), así que
 * se vacía solo cuando la URL cambia y nunca conserva un texto viejo.
 */
export function rangeAnnouncement(errors: RangeErrors, filters: FiltersData, currentYear: number): string {
  const configs = getRangeFilters(currentYear);
  const visible = (Object.keys(errors) as RangeFilterName[])
    .map((name) => visibleRangeError(errors[name] ?? null, rangeUrlValues(configs[name], filters)))
    .filter((error) => error !== null);
  return visible.at(-1)?.message ?? "";
}
