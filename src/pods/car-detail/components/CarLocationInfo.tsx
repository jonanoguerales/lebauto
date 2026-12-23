import { Button } from "@/common/components/ui/button";
import { Phone } from "lucide-react";
import type { CarDetail } from "../car-detail.vm";

interface CarLocationInfoProps {
  car: CarDetail; 
}

export default function CarLocationInfo({ car }: CarLocationInfoProps) {
  const dealershipName = car.dealershipName || "Nuestro Concesionario Principal";
  const address = car.dealershipAddress || "Avenida de los Coches, 123, 28001 Madrid"; 
  const phone = car.dealershipPhone || "+34912345678"; 
  const hoursWeekdays = car.dealershipHoursWeekdays || "09:30 a 20:30";
  const hoursSaturday = car.dealershipHoursSaturday || "10:00 a 14:00 y 17:00 a 20:30";
  const hoursSunday = car.dealershipHoursSundayStatus || "Cerrado";

  const mapQuery = car.latitude && car.longitude 
    ? `${car.latitude},${car.longitude}` 
    : address;
  
  // Enlaces nativos (tel: y Google Maps en otra pestaña) en lugar de manejadores de clic: sin JS de cliente.
  const telHref = `tel:${phone.replace(/\s/g, '')}`;
  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <div className="flex flex-col items-center min-h-[300px] bg-white p-6 rounded-lg border shadow-md">
      <h3 className="text-xl font-semibold mb-1">{dealershipName}</h3>
      <p className="text-sm text-muted-foreground mb-4">{address}</p>

      <div className="space-y-1 text-sm mb-4">
        <p><strong>Lunes a Viernes:</strong> {hoursWeekdays}</p>
        <p><strong>Sábado:</strong> {hoursSaturday}</p>
        <p><strong>Domingo:</strong> {hoursSunday}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button variant="outline" className="min-h-11 sm:flex-1" asChild>
          <a href={telHref} aria-label={`Llamar a ${dealershipName}`}>
            <Phone className="mr-2 h-4 w-4" /> Llamar
          </a>
        </Button>
        <Button className="min-h-11 sm:flex-1" asChild>
          <a href={directionsHref} target="_blank" rel="noopener noreferrer" aria-label={`Cómo llegar a ${dealershipName} (se abre en una pestaña nueva)`}>
            Cómo llegar
          </a>
        </Button>
      </div>
    </div>
  );
}