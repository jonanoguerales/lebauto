import { formatEuros, formatPrice } from "@/common/helpers/format-price";
import type { CarDocumentRow, StockCarRow, StockRows } from "./api/chatbot.assistant.api-model";

// Datos de la base → texto que lee el modelo (AC-21).

const MAX_STOCK_LENGTH = 16_000;
const MAX_DOCUMENT_LENGTH = 800;

/** Texto ajeno en una línea y sin `<` `>`: no puede cerrar el bloque de datos en el que va ni abrir otro. */
export function asData(text: string): string {
  return text.replaceAll("<", "‹").replaceAll(">", "›").replace(/\s+/g, " ").trim();
}

export const carPath = (slug: string) => `/coches-segunda-mano/${encodeURIComponent(slug)}`;

/** Sin corchetes, que romperían el enlace del que es el texto. */
export const carName = ({ brand, model, variant }: StockCarRow) => asData([brand, model, variant].filter(Boolean).join(" ")).replace(/[[\]]/g, "");

/** El nombre va ya como enlace a su ficha: el modelo lo copia tal cual en vez de montarlo él (o de olvidarlo). */
export function mapCarToLine(car: StockCarRow): string {
  const name = carName(car);
  const parts = [
    car.slug ? `[${name}](${carPath(car.slug)})` : name,
    `año ${car.year}`,
    formatEuros(car.price),
    car.monthly_price && `${formatEuros(car.monthly_price)}/mes`,
    `${formatPrice(car.mileage)} km`,
    car.fuel,
    car.body_type,
    car.transmission,
    `color ${car.color}`,
    car.environmental_tag && `etiqueta ${car.environmental_tag}`,
    car.electric_range && `autonomía ${formatPrice(car.electric_range)} km`,
    car.power && `${car.power} CV`,
    `estado ${car.condition}`,
    car.location && `en ${car.location}`,
  ];
  return `- ${asData(parts.filter(Boolean).join(" | "))}`;
}

/** «Eléctrico 8, Gasolina 3»: los modelos de lenguaje cuentan mal, así que se les da contado. */
function countBy(rows: StockCarRow[], key: "brand" | "fuel" | "body_type" | "condition"): string {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row[key], (counts.get(row[key]) ?? 0) + 1);
  return asData([...counts].map(([value, count]) => `${value || "sin indicar"} ${count}`).join(", "));
}

/** Lista resumida del stock, del más barato al más caro. Si no cabe entera, dice cuántos coches faltan. */
export function mapStockToText({ rows, total }: StockRows): string {
  const lines: string[] = [];
  let length = 0;
  for (const line of rows.map(mapCarToLine)) {
    length += line.length + 1;
    if (length > MAX_STOCK_LENGTH) break;
    lines.push(line);
  }

  const summary = [`Total de coches en la web: ${total}.`];
  if (rows.length === total && total > 0) {
    summary.push(
      `Por marca: ${countBy(rows, "brand")}.`,
      `Por combustible: ${countBy(rows, "fuel")}.`,
      `Por carrocería: ${countBy(rows, "body_type")}.`,
      `Por estado: ${countBy(rows, "condition")}.`,
      "No hay ningún coche de otra marca, combustible o carrocería.",
    );
  }
  if (lines.length < total) {
    summary.push(`La lista solo tiene los ${lines.length} más baratos: el resto está en el catálogo (/coches-segunda-mano).`);
  }
  return [...summary, "Lista, del más barato al más caro:", ...lines].join("\n");
}

export function mapDocumentsToText(documents: CarDocumentRow[]): string {
  return documents.map(({ content }) => `- ${asData(content).slice(0, MAX_DOCUMENT_LENGTH)}`).join("\n");
}
