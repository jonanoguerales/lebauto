import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import type { ChargerListRow } from "./charger-list.api-model";

// La misma consulta que el antiguo fetchChargers de src/app/supabase/supabase.ts (el dashboard y la portada
// tienen la suya), con el cliente anónimo de servidor. El CRUD del dashboard invalida la etiqueta `chargers` (T-15b).

/**
 * Todos los cargadores. Datos públicos (sin cookies) cacheados: la página sigue siendo estática (○). La frescura la
 * da `updateTag(chargers)`; `hours` solo acota los cambios hechos fuera del dashboard. Un fallo se cachea solo
 * `minutes` para no dejar el listado vacío una hora.
 */
export async function getChargers(): Promise<ChargerListRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS.chargers); // La invalida el CRUD de cargadores del dashboard (T-15b).

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("chargers")
      .select("*")
      .overrideTypes<ChargerListRow[], { merge: false }>();
    if (error) {
      console.error("Error fetching chargers:", error);
      cacheLife("minutes");
      return [];
    }
    cacheLife("hours");
    return data || [];
  } catch (error) {
    console.error("Error in getChargers:", error);
    cacheLife("minutes");
    return [];
  }
}
