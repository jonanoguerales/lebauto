import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import type { ChargerDetailRow } from "./charger-detail.api-model";

// La misma consulta que el antiguo fetchChargerDetailsBySlug de src/app/supabase/supabase.ts, con el cliente
// anónimo de servidor. La etiqueta `chargers` la invalida el dashboard (T-15b).

/**
 * Slug que se prerenderiza si no hay cargadores o Supabase falla en el build: con Cache Components,
 * `generateStaticParams` tiene que devolver al menos un parámetro (si no, el build falla) y la página responde
 * 404 para este slug. Los cargadores reales se generan bajo demanda en su primera visita.
 */
export const CHARGER_PLACEHOLDER_SLUG = "__sin-cargadores__";

/**
 * Parámetros de `generateStaticParams` de la ficha: todos los slugs. Sin `'use cache'`: en producción solo se
 * ejecuta en el build (en ISR no se vuelve a llamar), así que una entrada de caché no se leería nunca, y un fallo
 * cacheado dejaría el marcador de posición en `next dev`. Un fallo no rompe el build: se registra y se usa el marcador.
 */
export async function getChargerStaticParams(): Promise<{ slug: string }[]> {
  try {
    const supabase = createPublicClient();
    // El slug es nullable en el esquema: solo los cargadores que lo tienen tienen ficha.
    const { data, error } = await supabase.from("chargers").select("slug").not("slug", "is", null);

    if (error) {
      console.error("Error fetching charger slugs:", error);
    } else if (data.length > 0) {
      return data.map(({ slug }) => ({ slug: slug as string }));
    }
  } catch (error) {
    console.error("Error in getChargerStaticParams:", error);
  }
  return [{ slug: CHARGER_PLACEHOLDER_SLUG }];
}

/**
 * Cargador por slug. Datos públicos (sin cookies) cacheados `hours` (plan, Fase 4): la frescura la da
 * `updateTag(chargers)` y la hora solo acota los cambios hechos fuera del dashboard. Un slug que no existe (no es
 * un error: `maybeSingle` devuelve `null`) o un fallo de Supabase se cachean solo `minutes`. La página y su
 * metadata comparten esta función.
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
      .maybeSingle<ChargerDetailRow>();

    if (error) console.error("Error fetching charger details by slug:", error);
    if (!data) {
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
