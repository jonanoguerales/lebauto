import type { CarDetail } from "./car-detail.vm";
import CarGallery from "./components/CarGallery";
import CarInfo from "./components/CarInfo";
import CarFeatures from "./components/CarFeatures";
import CarContact from "./components/CarContact";
import CarDimensionsPerformance from "./components/CarDimensionsPerformance";
import CarFinancingSimulator from "./components/CarFinancingSimulator";
import CarLocationInfo from "./components/CarLocationInfo";
import CarLocationMap from "./components/CarLocationMap";
import SellCarBanner from "./components/SellCarBanner";

export interface CarDetailViewProps {
  car: CarDetail;
}

// Presentación de la ficha (AC-9): galería, datos, equipamiento, dimensiones, simulador, ubicación y contacto.
export function CarDetailView({ car }: CarDetailViewProps) {
  return (
    <section className="grid lg:grid-cols-[2fr_1fr] gap-8 animate-fadeInAfterLoad">
      <div className="space-y-8">
        <CarGallery images={car.images} altPrefix={`Imagen de ${car.brand} ${car.model}`} />
        <CarInfo car={car} />
        <CarFeatures features={car.features} />
        <CarDimensionsPerformance car={car} />
        <CarFinancingSimulator price={car.price} financePrice={car.financePrice} />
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
        <SellCarBanner />
      </div>

      <div className="lg:sticky lg:top-24 h-fit">
        <CarContact car={car} />
      </div>
    </section>
  );
}
