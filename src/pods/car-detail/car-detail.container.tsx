import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/common/components/JsonLd";
import { getCarBySlug } from "./api/car-detail.api";
import { buildCarJsonLd } from "./car-detail.json-ld";
import { mapCarDetailRowToVm } from "./car-detail.mappers";
import { buildCarDetailMetadata } from "./car-detail.metadata";
import { CarDetailView } from "./car-detail.component";

// Sin <Suspense> por encima: la ficha se prerenderiza entera (ensureStatic = "navigation" en la página), así que
// notFound() se decide antes de enviar la respuesta y llega con estado HTTP 404 (AC-10). getCarBySlug está
// cacheada ('use cache'), así que la página y generateMetadata comparten una sola consulta por slug.
export async function CarDetailContainer({ slug }: { slug: string }) {
  const row = await getCarBySlug(slug);

  if (!row) {
    notFound();
  }

  const car = mapCarDetailRowToVm(row);
  return (
    <>
      <CarDetailView car={car} />
      <JsonLd data={buildCarJsonLd(car, slug)} />
    </>
  );
}

export async function getCarDetailMetadata(slug: string): Promise<Metadata> {
  const row = await getCarBySlug(slug);
  return buildCarDetailMetadata(row ? mapCarDetailRowToVm(row) : null, slug);
}
