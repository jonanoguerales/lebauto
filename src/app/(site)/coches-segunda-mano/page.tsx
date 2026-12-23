import type { Metadata } from "next";
import { buildCatalogMetadata, CarCatalogContainer } from "@/pods/car-catalog";

export async function generateMetadata({ searchParams }: PageProps<"/coches-segunda-mano">): Promise<Metadata> {
  return buildCatalogMetadata(await searchParams);
}

// Ruta que espera a los datos (decisión del humano en T-19, AC-8): el listado sale entero en el HTML, visible sin
// JavaScript, en vez de un skeleton en streaming que sin JS nunca se sustituye. Por eso no hay `<Suspense>` ni
// `loading.tsx` alrededor de los resultados, y `instant = false` permite que la ruta bloquee leyendo `searchParams`
// (opción «[block]» del error de prerender, docs de Next 16: guides/building «A blocking product page» y
// route-segment-config/instant). La espera es corta porque la consulta está cacheada por filtros, orden y página.
export const instant = false;

export default function CatalogPage({ searchParams }: PageProps<"/coches-segunda-mano">) {
  return <CarCatalogContainer searchParams={searchParams} />;
}
