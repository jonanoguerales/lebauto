import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChargerBySlug } from "./api/charger-detail.api";
import { mapChargerDetailRowToVm } from "./charger-detail.mappers";
import { buildChargerDetailMetadata } from "./charger-detail.metadata";
import { ChargerDetailView } from "./charger-detail.component";

// Sin <Suspense> por encima: la ficha se prerenderiza entera (ensureStatic = "navigation" en la página), así que
// notFound() se decide antes de enviar la respuesta y llega con estado HTTP 404 (AC-12). getChargerBySlug está
// cacheada ('use cache'), así que la página y generateMetadata comparten una sola consulta por slug.
export async function ChargerDetailContainer({ slug }: { slug: string }) {
  const row = await getChargerBySlug(slug);

  if (!row) {
    notFound();
  }

  return <ChargerDetailView charger={mapChargerDetailRowToVm(row)} />;
}

export async function getChargerDetailMetadata(slug: string): Promise<Metadata> {
  const row = await getChargerBySlug(slug);
  return buildChargerDetailMetadata(row ? mapChargerDetailRowToVm(row) : null);
}
