import "server-only";
import { createClient } from "@/core/supabase/server";
import type { Charger } from "../dashboard-chargers.vm";

/**
 * Cargadores para el dashboard, en orden de alta (como los añade la tabla). Cliente de servidor (D-11): lee la
 * sesión de las cookies, así que la ruta es dinámica. Todas las columnas: la tabla y el formulario de edición las
 * usan. Devuelve null si falla la consulta para que la pantalla muestre el aviso de error en vez de una tabla vacía.
 */
export async function getChargers(): Promise<Charger[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("chargers").select("*").order("created_at");
  if (error) {
    console.error("Error cargando cargadores:", error.code, error.message);
    return null;
  }
  return data;
}
