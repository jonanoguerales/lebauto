// Orden por columnas de las tablas del dashboard (vehículos, cargadores y características). Sin dominio.

export type SortDirection = "asc" | "desc";

export interface SortState<F> {
  field: F | null;
  direction: SortDirection;
}

// Pulsar el mismo encabezado alterna el sentido; uno nuevo empieza en ascendente.
export function nextSort<F>(current: SortState<F>, field: F): SortState<F> {
  if (current.field === field) {
    return { field, direction: current.direction === "asc" ? "desc" : "asc" };
  }
  return { field, direction: "asc" };
}

// Sin opciones equivale a `localeCompare`, así que el orden es el mismo que antes del refactor.
const collator = new Intl.Collator();

// Copia ordenada por el campo elegido: texto con el collator y números de menor a mayor. Sin campo, o con
// valores de distinto tipo, conserva el orden (el `sort` es estable).
export function sortByField<T>(items: readonly T[], sort: SortState<keyof T>): T[] {
  const { field, direction } = sort;
  if (field === null) return [...items];

  const factor = direction === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    const aValue = a[field];
    const bValue = b[field];
    if (typeof aValue === "string" && typeof bValue === "string") return factor * collator.compare(aValue, bValue);
    if (typeof aValue === "number" && typeof bValue === "number") return factor * (aValue - bValue);
    return 0;
  });
}
