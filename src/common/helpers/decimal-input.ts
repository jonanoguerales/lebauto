// Números que se escriben a mano en los formularios del dashboard, en campos de texto (DecimalInput): type="number" se
// come la coma y «7,4» acabaría en 74. Las columnas guardan dos decimales como máximo.

export const DECIMAL_FORMAT_MESSAGE = "Escribe solo el número, sin puntos de miles y con dos decimales como máximo";

/**
 * Coma o punto decimal y dos decimales como máximo, así que «20.000» no se toma por 20. Un campo vacío vale `empty`; lo
 * que no es un número se queda como texto para que el esquema dé su mensaje.
 */
export function parseDecimalInput(value: unknown, empty: 0 | null | undefined): unknown {
  if (typeof value !== "string") return value;
  const text = value.trim();
  if (text === "") return empty;
  return /^-?\d+([.,]\d{0,2})?$/.test(text) ? Number(text.replace(",", ".")) : text;
}

/** Texto con el que se rellena el campo: coma decimal, sin puntos de miles, y vacío si no hay dato. */
export function formatDecimalInput(value: number | null | undefined): string {
  return value === null || value === undefined ? "" : String(value).replace(".", ",");
}
