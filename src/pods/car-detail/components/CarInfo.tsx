import type { CarDetail } from "../car-detail.vm";
import { Badge } from "@/common/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import Image from "next/image";
import CarTechnicalDetails from "./CarTechnicalDetails";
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
          {car.ivaDeductible && <Badge variant="outline">IVA Deducible</Badge>}
        </div>
        <div className="flex justify-between gap-2 mb-4">
          <div className="flex flex-col">
            <h1 className="text-3xl font-bold">
              {car.brand} {car.model}
            </h1>
            <p className="text-xl text-muted-foreground">{car.variant}</p>
          </div>
          <Image
            src={`/distintivos/${car.environmentalTag}.svg`}
            width={50}
            height={50}
            alt="Etiqueta medioambiental"
            className="rounded-full"
          />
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

      <Tabs defaultValue="descripcion">
        <TabsList className="w-full h-auto grid grid-cols-2">
          <TabsTrigger value="descripcion" className="min-h-11 text-slate-600">Descripción</TabsTrigger>
          <TabsTrigger value="detalles" className="min-h-11 text-slate-600">Detalles técnicos</TabsTrigger>
        </TabsList>
        <TabsContent
          value="descripcion"
          className="p-4 bg-muted/30 rounded-md mt-2"
        >
          <p>{car.description}</p>
        </TabsContent>
        <TabsContent
          value="detalles"
          className="p-4 bg-muted/30 rounded-md mt-2"
        >
          <CarTechnicalDetails car={car} />
        </TabsContent>
      </Tabs>
    </section>
  );
}
