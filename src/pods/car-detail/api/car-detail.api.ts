import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import { CAR_DETAIL_COLUMNS, CAR_DETAIL_FEATURES_ORDER, type CarDetailRow } from "./car-detail.api-model";

// Una sola petición: el coche con sus imágenes y sus características embebidas. Las imágenes salen en el orden
// en que se subieron (created_at) y el equipamiento agrupado por tipo: `features.position` (migración 0005, AC-9)
// con el nombre como desempate.

/**
 * Slug que se prerenderiza si no hay coches o Supabase falla en el build: con Cache Components,
 * `generateStaticParams` tiene que devolver al menos un parámetro (si no, el build falla) y la página responde
 * 404 para este slug. Los coches reales se generan bajo demanda en su primera visita.
 */
export const CAR_PLACEHOLDER_SLUG = "__sin-coches__";

/**
 * Parámetros de `generateStaticParams` de la ficha: todos los slugs. Sin `'use cache'`: en producción solo se
 * ejecuta en el build (en ISR no se vuelve a llamar), así que una entrada de caché no se leería nunca, y un fallo
 * cacheado dejaría el marcador de posición en `next dev`. Un fallo no rompe el build: se registra y se usa el marcador.
 */
export async function getCarStaticParams(): Promise<{ slug: string }[]> {
  try {
    const supabase = createPublicClient();
    // El slug es nullable (createCar lo pone después de insertar): solo los que ya lo tienen tienen ficha.
    const { data, error } = await supabase.from("cars").select("slug").not("slug", "is", null);

    if (error) {
      console.error("Error fetching car slugs:", error);
    } else if (data.length > 0) {
      return data.map(({ slug }) => ({ slug: slug as string }));
    }
  } catch (error) {
    console.error("Error in getCarStaticParams:", error);
  }
  return [{ slug: CAR_PLACEHOLDER_SLUG }];
}

/**
 * Coche por slug con sus imágenes y características. Datos públicos (sin cookies) cacheados `hours` (plan, Fase 4):
 * la frescura la dan `updateTag(cars)` y `updateTag(features)`, y la hora solo acota los cambios hechos fuera del
 * dashboard. Un slug que no existe (no es un error: `maybeSingle` devuelve `null`) o un fallo de Supabase se
 * cachean solo `minutes`. La página y su metadata comparten esta función, así que solo se consulta una vez.
 */
export async function getCarBySlug(slug: string): Promise<CarDetailRow | null> {
  "use cache";
  // Muestra los nombres del equipamiento: el CRUD de características del dashboard la invalida (T-15a).
  cacheTag(CACHE_TAGS.features);
  cacheTag(CACHE_TAGS.cars); // La invalida el CRUD de vehículos del dashboard (T-15c).

  try {
    const supabase = createPublicClient();
    let query = supabase
      .from("cars")
      .select(`${CAR_DETAIL_COLUMNS.join(", ")}, car_images(image_url), features(name)`)
      .eq("slug", slug)
      .order("created_at", { referencedTable: "car_images" });
    // Cada order() añade una columna a `features.order` (position.asc,name.asc), no la sustituye.
    for (const column of CAR_DETAIL_FEATURES_ORDER) query = query.order(column, { referencedTable: "features" });
    const { data, error } = await query.maybeSingle<CarDetailRow>();

    if (error) console.error("Error fetching car details by slug:", error);
    if (!data) {
      cacheLife("minutes");
      return null;
    }
    cacheLife("hours");
    return data;
  } catch (error) {
    console.error("Error in getCarBySlug:", error);
    cacheLife("minutes");
    return null;
  }
}
