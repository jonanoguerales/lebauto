import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/common/components/ui/badge";
import { EnvironmentalBadge } from "@/common/components/EnvironmentalBadge";
import { LinkPendingHint } from "@/common/components/LinkPendingHint";
import { formatMeasure } from "@/common/helpers/format-measure";
import { formatEuros } from "@/common/helpers/format-price";

// Tarjeta de coche en cuadrícula de la portada, con su propio contrato de datos (cualquier VM con estos campos
// sirve). El catálogo usa la suya (pods/car-catalog CatalogCarCard), que cambia entre cuadrícula y lista con CSS.
export interface CarCardGridData {
  slug?: string;
  brand: string;
  model: string;
  variant?: string;
  condition: string;
  price: number;
  monthlyPrice?: number;
  ivaDeductible?: boolean;
  images: string[];
  year: number;
  mileage: number;
  power?: number;
  fuel: string;
  environmentalTag: string;
}

interface CarCardGridProps {
  car: CarCardGridData;
}

// Ancho de la diapositiva del carrusel y, desde 1024 px, una de las cuatro columnas.
const IMAGE_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 48vw, (min-width: 640px) 65vw, 85vw";

export default function CarCardGrid({ car }: CarCardGridProps) {
  const mainImage = car.images?.[0] || "/placeholder.svg";

  return (
    <Link
      href={`/coches-segunda-mano/${car.slug}`}
      className="block bg-card rounded-lg border shadow-xs hover:shadow-md transition-shadow animate-fade-in"
      aria-label={`Ver detalles del ${car.brand} ${car.model}`}
    >
      <article>
        <div className="relative">
          <LinkPendingHint className="top-2 left-2 z-10 size-7 rounded-full bg-black/60 p-2 text-white" />
          <div className="absolute top-2 right-2 z-10">
            <Image
              src="/logo.webp"
              width={32}
              height={32}
              alt="Logo empresa"
              className="rounded-full"
            />
          </div>
          <div className="relative h-48">
            <Image
              src={mainImage}
              alt={`Imagen del ${car.brand} ${car.model}`}
              fill
              sizes={IMAGE_SIZES}
              className="object-cover rounded-t-lg"
              loading="lazy"
            />
            <div className="absolute bottom-2 right-2 bg-black/60 text-white px-2 py-1 rounded text-sm">
              1/{car.images?.length || 0}
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold">
              {car.brand} {car.model}
            </h3>
            <EnvironmentalBadge tag={car.environmentalTag} size={32} />
          </div>

          <p className="text-sm text-muted-foreground mb-4">{car.variant}</p>

          <div className="grid grid-cols-2 gap-2 text-sm mb-4">
            <InfoItem label="Combustible" value={car.fuel} />
            <InfoItem label="Año" value={car.year.toString()} />
            {!!car.power && <InfoItem label="Potencia" value={`${car.power} CV`} />}
            <InfoItem label="Kilómetros" value={formatMeasure(car.mileage || 0, "km")} />
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="secondary">En stock</Badge>
            <Badge variant="secondary">{car.condition}</Badge>
            {car.ivaDeductible && <Badge variant="outline">IVA deducible</Badge>}
          </div>

          <div className="border-t pt-4">
            <div className="flex flex-wrap justify-between items-baseline gap-x-2 mb-2">
              <p className="text-xl font-bold text-primary">{formatEuros(car.price)}</p>
              {/* La nota del asterisco es una por listado (FinancingNote). */}
              {!!car.monthlyPrice && (
                <p className="text-sm text-muted-foreground whitespace-nowrap">{formatEuros(car.monthlyPrice)}/mes*</p>
              )}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
