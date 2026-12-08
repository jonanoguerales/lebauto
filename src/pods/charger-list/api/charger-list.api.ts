import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import type { ChargerListRow } from "./charger-list.api-model";

// La misma consulta que el antiguo fetchChargers de src/app/supabase/supabase.ts (el dashboard y la portada
// tienen la suya), con el cliente anónimo de servidor. El CRUD del dashboard invalida la etiqueta `chargers` (T-15b).

/** Todos los cargadores. Datos públicos (sin cookies) cacheados 1 minuto: la página sigue siendo estática (○). */
export async function getChargers(): Promise<ChargerListRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.chargers); // La invalida el CRUD de cargadores del dashboard (T-15b).

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("chargers")
      .select("*")
      .overrideTypes<ChargerListRow[], { merge: false }>();
    if (error) {
      console.error("Error fetching chargers:", error);
      return [];
    }
    return data || [];
  } catch (error) {
    console.error("Error in getChargers:", error);
    return [];
  }
}
