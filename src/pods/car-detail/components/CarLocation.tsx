import type { CarDetail } from "../car-detail.vm";
import CarLocationInfo from "./CarLocationInfo";
import CarLocationMap from "./CarLocationMap";

// Concesionario y mapa de la ficha (AC-9). Un coche sin concesionario ni ubicación guardados no muestra la sección.
export default function CarLocation({ car }: { car: CarDetail }) {
  const known = [car.location, car.dealershipName, car.dealershipAddress, car.dealershipPhone, car.latitude];
  if (!known.some(Boolean)) return null;

  return (
    <div className="space-y-6 pt-6 border-t">
      <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8 text-slate-800">
        Visítanos y pruébalo
      </h2>
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-6 items-start">
        <CarLocationInfo car={car} />
        <CarLocationMap
          addressQuery={car.dealershipAddress || car.location}
          latitude={car.latitude}
          longitude={car.longitude}
          title={`Ubicación de ${car.brand} ${car.model}`}
        />
      </div>
    </div>
  );
}
