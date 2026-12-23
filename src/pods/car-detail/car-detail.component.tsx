import type { CarDetail } from "./car-detail.vm";
import CarGallery from "./components/CarGallery";
import CarInfo from "./components/CarInfo";
import CarFeatures from "./components/CarFeatures";
import CarContact from "./components/CarContact";
import CarDimensionsPerformance from "./components/CarDimensionsPerformance";
import CarFinancingSimulator from "./components/CarFinancingSimulator";
import CarLocation from "./components/CarLocation";
import SellCarBanner from "./components/SellCarBanner";

export interface CarDetailViewProps {
  car: CarDetail;
}

// Presentación de la ficha (AC-9): galería, datos, equipamiento, dimensiones, simulador, ubicación y contacto.
export function CarDetailView({ car }: CarDetailViewProps) {
  return (
    <section className="grid lg:grid-cols-[2fr_1fr] gap-8">
      <div className="space-y-8">
        <CarGallery images={car.images} altPrefix={`Imagen de ${car.brand} ${car.model}`} />
        <CarInfo car={car} />
        <CarFeatures features={car.features} />
        <CarDimensionsPerformance car={car} />
        <CarFinancingSimulator price={car.price} financePrice={car.financePrice} />
        <CarLocation car={car} />
        <SellCarBanner />
      </div>

      <div className="lg:sticky lg:top-24 h-fit">
        <CarContact car={car} />
      </div>
    </section>
  );
}
