import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/core/supabase/public";
import type { ChargerDetailRow } from "./charger-detail.api-model";

// La misma consulta que el antiguo fetchChargerDetailsBySlug de src/app/supabase/supabase.ts, con el cliente
// anónimo de servidor. generateStaticParams y cacheTag llegan en la Fase 4.

/**
 * Cargador por slug. Datos públicos (sin cookies) cacheados 1 minuto, como el antiguo `revalidate = 60`. La
 * página y su metadata comparten esta función, así que solo se consulta una vez.
 */
export async function getChargerBySlug(slug: string): Promise<ChargerDetailRow | null> {
  "use cache";
  cacheLife("minutes");

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("chargers")
      .select("*")
      .eq("slug", slug)
      .single<ChargerDetailRow>();

    if (error) {
      console.error("Error fetching charger details by slug:", error);
      return null;
    }
    return data;
  } catch (error) {
    console.error("Error in getChargerBySlug:", error);
    return null;
  }
}
