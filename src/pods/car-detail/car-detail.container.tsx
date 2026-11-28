import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCarBySlug } from "./api/car-detail.api";
import { mapCarDetailRowToVm } from "./car-detail.mappers";
import { buildCarDetailMetadata } from "./car-detail.metadata";
import { CarDetailView } from "./car-detail.component";

// Corre dentro del <Suspense> de la página. getCarBySlug está cacheada ('use cache' + cacheLife("minutes")), así
// que la página y generateMetadata comparten una sola consulta por slug.
export async function CarDetailContainer({ slug }: { slug: string }) {
  const row = await getCarBySlug(slug);

  if (!row) {
    notFound();
  }

  return <CarDetailView car={mapCarDetailRowToVm(row)} />;
}

export async function getCarDetailMetadata(slug: string): Promise<Metadata> {
  const row = await getCarBySlug(slug);
  return buildCarDetailMetadata(row ? mapCarDetailRowToVm(row) : null);
}
