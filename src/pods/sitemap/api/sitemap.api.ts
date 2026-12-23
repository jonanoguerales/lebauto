import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";

export interface SitemapRow {
  slug: string;
  /** La actualiza un trigger de la base de datos en cada cambio de la fila (0001_schema.sql). */
  updated_at: string;
}

/**
 * Fichas publicadas de coches o cargadores (el slug es nullable: sin él no hay ficha). Datos públicos, sin cookies,
 * cacheados `hours` con la etiqueta de su tabla, que el dashboard invalida al guardar (AC-27); un fallo se cachea solo
 * `minutes` y deja el sitemap con las páginas fijas.
 */
export async function getSitemapRows(table: "cars" | "chargers"): Promise<SitemapRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS[table]);

  try {
    const { data, error } = await createPublicClient()
      .from(table)
      .select("slug, updated_at")
      .not("slug", "is", null)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .overrideTypes<SitemapRow[], { merge: false }>();
    if (error) {
      console.error(`Error fetching sitemap rows of ${table}:`, error);
      cacheLife("minutes");
      return [];
    }
    cacheLife("hours");
    return data;
  } catch (error) {
    console.error(`Error in getSitemapRows(${table}):`, error);
    cacheLife("minutes");
    return [];
  }
}
