import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { abortAfter, AiUnavailableError, getEmbedding } from "@/core/ai";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import { STOCK_CAR_COLUMNS, type CarDocumentRow, type StockCarRow, type StockRows } from "./chatbot.assistant.api-model";

const MAX_STOCK_CARS = 80;
const SEARCH_TIMEOUT_MS = 2_500;
// Similitud coseno (1 = igual). Por debajo de 0,3 este modelo apenas ve relación entre dos textos. Es un punto de
// partida: hay que ajustarlo con preguntas reales cuando `documentos` tenga datos (T-24c).
const MATCH_THRESHOLD = 0.3;
const MATCH_COUNT = 4;

/**
 * Coches en venta para el asistente. Los invalida el CRUD de vehículos (`cars`). Si falla, lanza (y no se cachea): con
 * una lista vacía el asistente diría que no hay coches.
 */
export async function getCachedStock(): Promise<StockRows> {
  "use cache";
  cacheTag(CACHE_TAGS.cars);
  cacheLife("hours");

  const { data, count, error } = await createPublicClient()
    .from("cars")
    .select(STOCK_CAR_COLUMNS.join(", "), { count: "exact" })
    .order("price")
    .order("id")
    .range(0, MAX_STOCK_CARS - 1)
    .overrideTypes<StockCarRow[], { merge: false }>();
  if (error) throw new Error(`No se pudo leer el stock (${error.code})`);
  return { rows: data, total: count ?? data.length };
}

/**
 * Documentos de los coches más parecidos a la pregunta (RAG). Es un añadido: si falla, tarda o no encuentra nada,
 * devuelve una lista vacía y el asistente sigue solo con el stock.
 */
export async function searchCarDocuments(question: string, signal: AbortSignal): Promise<CarDocumentRow[]> {
  const limit = abortAfter(SEARCH_TIMEOUT_MS, signal);
  try {
    const { data, error } = await createPublicClient()
      .rpc("match_documentos", {
        p_query_embedding: await getEmbedding(question, limit.signal),
        p_match_threshold: MATCH_THRESHOLD,
        p_match_count: MATCH_COUNT,
      })
      .abortSignal(limit.signal);
    if (error) throw new AiUnavailableError(`match_documentos: ${error.code || "sin respuesta"}`);
    return data as CarDocumentRow[];
  } catch (error) {
    if (!signal.aborted) {
      console.warn("Asistente sin búsqueda semántica:", error instanceof AiUnavailableError ? error.message : "sin configurar");
    }
    return [];
  } finally {
    limit.clearTimer();
  }
}
