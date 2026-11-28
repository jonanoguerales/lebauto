import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/core/supabase/public";
import type { ChargerListRow } from "./charger-list.api-model";

// La misma consulta que fetchChargers de src/app/supabase/supabase.ts (que sigue usando el dashboard y la
// portada), con el cliente anónimo de servidor. cacheTag llega en la Fase 4.

/** Todos los cargadores. Datos públicos (sin cookies) cacheados 1 minuto: la página sigue siendo estática (○). */
export async function getChargers(): Promise<ChargerListRow[]> {
  "use cache";
  cacheLife("minutes");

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
