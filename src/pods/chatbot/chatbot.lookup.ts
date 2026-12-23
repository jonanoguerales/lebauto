import type { CatalogSearch } from "@/common/helpers/catalog-search";
import { getStockModels } from "./api/chatbot.catalog.actions";
import { findFAQAnswer } from "./chatbot.faq";
import { parseCatalogSearch, type StockModel } from "./chatbot.search";

const STOCK_TIMEOUT_MS = 1_500;

/** Marcas y modelos en venta. Solo afinan la búsqueda: si la consulta falla o tarda, se sigue sin ellos y el chat no se bloquea. */
async function readStockModels(): Promise<StockModel[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<StockModel[]>((resolve) => {
    timer = setTimeout(() => resolve([]), STOCK_TIMEOUT_MS);
  });
  try {
    return await Promise.race([getStockModels(), timeout]);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/** Filtros de lo escrito con las marcas y modelos que hay en venta. Sin respuesta se buscan solo las marcas conocidas. */
export async function readCatalogSearch(text: string): Promise<CatalogSearch> {
  return parseCatalogSearch(text, await readStockModels());
}

/** Respuesta frecuente, o `null` si la pregunta es para la IA. El stock solo se pide si hay una respuesta que descartar. */
export async function readFAQAnswer(question: string): Promise<string | null> {
  return findFAQAnswer(question) && findFAQAnswer(question, await readStockModels());
}
