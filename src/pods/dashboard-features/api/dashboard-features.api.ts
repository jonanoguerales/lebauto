import "server-only";
import { createClient } from "@/core/supabase/server";
import type { Feature } from "../dashboard-features.vm";

/**
 * Características para el dashboard, en orden de alta (como las añade la tabla). Cliente de servidor (D-11): lee
 * la sesión de las cookies, así que la ruta es dinámica. Devuelve null si falla la consulta para que la pantalla
 * muestre el aviso de error en lugar de una tabla vacía.
 */
export async function getFeatures(): Promise<Feature[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("features").select("id, name").order("created_at");
  if (error) {
    console.error("Error cargando características:", error.code, error.message);
    return null;
  }
  return data;
}
