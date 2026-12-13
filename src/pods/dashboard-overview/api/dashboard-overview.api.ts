import "server-only";
import { createClient } from "@/core/supabase/server";
import { mapDashboardOverview } from "../dashboard-overview.mappers";
import type { DashboardOverviewVm } from "../dashboard-overview.vm";
import {
  OVERVIEW_RECENT_SELECT,
  OVERVIEW_STATS_SELECT,
  type OverviewRecentRow,
  type OverviewStatsRow,
} from "./dashboard-overview.api-model";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/** Tope de filas por petición de PostgREST en Supabase (max_rows por defecto). */
const PAGE_SIZE = 1000;
const RECENT_LIMIT = 5;

/**
 * Columnas mínimas de todos los coches para los agregados (D-17). Pide el total exacto y pagina con range() por si
 * el inventario supera el tope de filas por petición; con el inventario actual es una sola petición. Si `count` no
 * llega, sigue pidiendo hasta una página vacía.
 */
async function getStatsRows(supabase: SupabaseServerClient): Promise<OverviewStatsRow[] | null> {
  const rows: OverviewStatsRow[] = [];
  let total = Number.POSITIVE_INFINITY;
  while (rows.length < total) {
    const { data, count, error } = await supabase
      .from("cars")
      .select(OVERVIEW_STATS_SELECT, { count: "exact" })
      .order("id")
      .range(rows.length, rows.length + PAGE_SIZE - 1)
      .overrideTypes<OverviewStatsRow[], { merge: false }>();
    if (error) {
      console.error("Error cargando estadísticas:", error.code, error.message);
      return null;
    }
    if (data.length === 0) break;
    rows.push(...data);
    total = count ?? Number.POSITIVE_INFINITY;
  }
  return rows;
}

/**
 * Estadísticas de la portada del dashboard (AC-28) con el cliente de servidor (D-11): lee la sesión de las cookies,
 * así que la ruta es dinámica y respeta RLS. Devuelve null si falla alguna consulta, para mostrar el aviso genérico.
 */
export async function getDashboardOverview(): Promise<DashboardOverviewVm | null> {
  const supabase = await createClient();
  const [rows, recent] = await Promise.all([
    getStatsRows(supabase),
    supabase
      .from("cars")
      .select(OVERVIEW_RECENT_SELECT)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(RECENT_LIMIT)
      .overrideTypes<OverviewRecentRow[], { merge: false }>(),
  ]);
  if (recent.error) console.error("Error cargando vehículos recientes:", recent.error.code, recent.error.message);
  if (!rows || recent.error) return null;
  return mapDashboardOverview(rows, recent.data, new Date());
}
