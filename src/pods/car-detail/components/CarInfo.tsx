import type { CarDetail } from "../car-detail.vm";
import { Badge } from "@/common/components/ui/badge";
import { EnvironmentalBadge } from "@/common/components/EnvironmentalBadge";
import { CarDescriptionTabs } from "./CarDescriptionTabs";
import { InfoItem } from "./InfoItem";

interface CarInfoProps {
  car: CarDetail;
}

export default function CarInfo({ car }: CarInfoProps) {
  return (
    <section className="mb-8">
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 mb-2">
          <Badge>{car.condition}</Badge>
          {car.ivaDeductible && <Badge variant="outline">IVA deducible</Badge>}
        </div>
        <div className="flex justify-between gap-2 mb-4">
          <div className="flex flex-col">
            <h1 className="text-3xl font-bold">
              {car.brand} {car.model}
            </h1>
            <p className="text-xl text-muted-foreground">{car.variant}</p>
          </div>
          <EnvironmentalBadge tag={car.environmentalTag} size={50} />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <InfoItem label="Combustible" value={car.fuel} />
          <InfoItem label="Año" value={car.year.toString()} />
          <InfoItem label="Potencia" value={car.power && `${car.power} CV`} />
          <InfoItem
            label="Kilómetros"
            value={`${car.mileage.toLocaleString("es-ES")} km`}
          />
          <InfoItem label="Transmisión" value={car.transmission} />
          <InfoItem label="Color" value={car.color} />
          <InfoItem label="Puertas" value={car.doors.toString()} />
          <InfoItem label="Ubicación" value={car.location} />
        </div>
      </div>

      <CarDescriptionTabs car={car} />
    </section>
  );
}
