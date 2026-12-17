import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import type { ChargerDetailRow } from "./charger-detail.api-model";

// La misma consulta que el antiguo fetchChargerDetailsBySlug de src/app/supabase/supabase.ts, con el cliente
// anónimo de servidor. generateStaticParams llega en la Fase 4; la etiqueta `chargers` la invalida el dashboard (T-15b).

/**
 * Cargador por slug. Datos públicos (sin cookies) cacheados `hours` (plan, Fase 4): la frescura la da
 * `updateTag(chargers)` y la hora solo acota los cambios hechos fuera del dashboard. Un slug que no existe o un
 * fallo de Supabase se cachean solo `minutes`. La página y su metadata comparten esta función.
 */
export async function getChargerBySlug(slug: string): Promise<ChargerDetailRow | null> {
  "use cache";
  cacheTag(CACHE_TAGS.chargers); // La invalida el CRUD de cargadores del dashboard (T-15b).

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("chargers")
      .select("*")
      .eq("slug", slug)
      .single<ChargerDetailRow>();

    if (error) {
      console.error("Error fetching charger details by slug:", error);
      cacheLife("minutes");
      return null;
    }
    cacheLife("hours");
    return data;
  } catch (error) {
    console.error("Error in getChargerBySlug:", error);
    cacheLife("minutes");
    return null;
  }
}
