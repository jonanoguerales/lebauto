import type { CatalogSearch } from "@/common/helpers/catalog-search";
import { getStockModels } from "./api/chatbot.catalog.actions";
import { parseCatalogSearch } from "./chatbot.search";

/** Filtros de lo escrito con las marcas y modelos que hay en venta. Sin red se buscan solo las marcas conocidas. */
export async function readCatalogSearch(text: string): Promise<CatalogSearch> {
  return parseCatalogSearch(text, await getStockModels().catch(() => []));
}
