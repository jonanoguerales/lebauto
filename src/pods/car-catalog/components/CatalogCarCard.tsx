import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/common/components/ui/badge";
import { EnvironmentalBadge } from "@/common/components/EnvironmentalBadge";
import { LinkPendingHint } from "@/common/components/LinkPendingHint";
import { getFinancedAmount } from "@/common/helpers/financing";
import { formatMeasure } from "@/common/helpers/format-measure";
import { formatEuros } from "@/common/helpers/format-price";
import type { CatalogCar } from "../car-catalog.vm";

interface CatalogCarCardProps {
  car: CatalogCar;
  /** Primera tarjeta del listado: es la LCP, así que su foto no se carga en diferido y va con prioridad alta. */
  priority?: boolean;
}

// Una sola tarjeta para las dos vistas del catálogo (antes CarCardGrid y CarCardList, dos árboles en el HTML).
// La forma la decide el CSS según el hueco de la propia tarjeta (contenedor `@container`, guía «card» de Modern Web
// Guidance): forma de lista cuando la tarjeta mide al menos 32rem (`@lg`) y la ventana 1024 px (`lg`); si no, cuadrícula.
// - Con `data-view="list"` el listado es de una columna y las tarjetas miden 600 px o más desde 1024 px → lista.
// - En la cuadrícula de escritorio (3 columnas) no pasan de ~360 px → cuadrícula.
// - Por debajo de 1024 px siempre cuadrícula, como antes (en una columna de 639 px la tarjeta mide ~570 px: sin el
//   `lg:` saldría en lista).
// El primer HTML ya sale con la forma correcta (sin salto al hidratar) y se ve igual sin JavaScript.
// La foto ocupa 300 px en lista y como mucho ~360 px por columna en la cuadrícula de escritorio.
const IMAGE_SIZES = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw";

export default function CatalogCarCard({ car, priority = false }: CatalogCarCardProps) {
  const mainImage = car.images?.[0] || "/placeholder.svg";
  // Sin cuota no se enseña «0 €/mes». La nota del asterisco es una por listado (FinancingNote).
  const monthly = car.monthlyPrice ? (
    <p className="text-sm text-muted-foreground whitespace-nowrap">{formatEuros(car.monthlyPrice)}/mes*</p>
  ) : null;

  return (
    <Link
      href={`/coches-segunda-mano/${car.slug}`}
      className="@container block bg-card rounded-lg border shadow-xs hover:shadow-md transition-shadow animate-fade-in"
      aria-label={`Ver detalles del ${car.brand} ${car.model}`}
    >
      <article className="lg:@lg:flex">
        <div className="relative lg:@lg:w-[300px]">
          <LinkPendingHint className="top-2 left-2 z-10 size-7 rounded-full bg-black/60 p-2 text-white" />
          <div className="absolute top-2 right-2 z-10">
            <Image src="/logo.webp" width={32} height={32} alt="Logo empresa" className="rounded-full" />
          </div>
          {/* Cuadrícula: foto de 192 px de alto. Lista: ocupa toda la columna, con el alto de la fila. */}
          <div className="relative h-48 lg:@lg:absolute lg:@lg:inset-0 lg:@lg:h-auto">
            <Image
              src={mainImage}
              alt={`Imagen del ${car.brand} ${car.model}`}
              fill
              sizes={IMAGE_SIZES}
              className="object-cover rounded-t-lg lg:@lg:rounded-l-lg lg:@lg:rounded-t-none"
              {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
            />
            <div className="absolute bottom-2 right-2 bg-black/60 text-white px-2 py-1 rounded text-sm">
              1/{car.images?.length || 0}
            </div>
          </div>
        </div>

        <div className="p-4 lg:@lg:p-6 lg:@lg:grow">
          {/* Cuadrícula: título y distintivo en una fila y la versión debajo, a todo el ancho (rejilla de dos columnas,
              el envoltorio es `contents`). Lista: título y versión juntos a la izquierda y el distintivo a la derecha. */}
          <div className="grid grid-cols-[1fr_auto] items-start lg:@lg:flex lg:@lg:justify-between">
            <div className="contents lg:@lg:block">
              <h3 className="font-semibold lg:@lg:text-xl lg:@lg:mb-2">
                {car.brand} {car.model}
              </h3>
              <p className="col-span-2 mt-2 mb-4 text-sm text-muted-foreground lg:@lg:mt-0 lg:@lg:mb-0 lg:@lg:text-base">
                {car.variant}
              </p>
            </div>
            <EnvironmentalBadge tag={car.environmentalTag} size={32} className="col-start-2 row-start-1" />
          </div>

          {/* Mismo orden que antes en cada vista: en la cuadrícula los kilómetros van a la segunda fila, a la derecha. */}
          <div className="grid grid-cols-2 gap-2 text-sm mb-4 lg:@lg:grid-cols-4 lg:@lg:justify-items-center lg:@lg:gap-4 lg:@lg:mt-4 lg:@lg:mb-0 lg:@lg:text-base">
            <InfoItem label="Combustible" value={car.fuel} />
            <InfoItem
              label="Kilómetros"
              value={formatMeasure(car.mileage || 0, "km")}
              className="col-start-2 row-start-2 lg:@lg:col-start-auto lg:@lg:row-start-auto"
            />
            <InfoItem label="Año" value={car.year.toString()} />
            {!!car.power && <InfoItem label="Potencia" value={`${car.power} CV`} />}
          </div>

          <div className="flex flex-wrap gap-2 mb-4 lg:@lg:mb-0 lg:@lg:mt-4">
            <Badge variant="secondary">En stock</Badge>
            <Badge variant="secondary">{car.condition}</Badge>
            {car.ivaDeductible && <Badge variant="outline">IVA deducible</Badge>}
          </div>

          {/* Precio de la cuadrícula: al contado y cuota. */}
          <div className="border-t pt-4 lg:@lg:hidden">
            <div className="flex flex-wrap justify-between items-baseline gap-x-2 mb-2">
              <p className="text-xl font-bold text-primary">{formatEuros(car.price)}</p>
              {monthly}
            </div>
          </div>
        </div>

        {/* Columna de precios de la lista: financiado, cuota y al contado (oculta en la cuadrícula). */}
        <div className="hidden p-6 border-l bg-muted/10 flex-col justify-between lg:@lg:flex">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Precio financiado</p>
            <p className="text-2xl font-bold text-primary">{formatEuros(getFinancedAmount(car))}</p>
            {monthly}
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Precio al contado</p>
            <p className="text-xl font-semibold">{formatEuros(car.price)}</p>
          </div>
        </div>
      </article>
    </Link>
  );
}

function InfoItem({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <p className="text-muted-foreground lg:@lg:text-sm">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
