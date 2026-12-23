import { Button } from "@/common/components/ui/button";
import { Phone } from "lucide-react";
import { toTelHref } from "../car-contact.vm";
import type { CarDetail } from "../car-detail.vm";

// Concesionario del coche (AC-9): solo los datos guardados; lo que falta no se muestra y sin ninguno no hay tarjeta.
export default function CarLocationInfo({ car }: { car: CarDetail }) {
  const { dealershipName: name, dealershipAddress: address, latitude, longitude } = car;
  // Enlaces nativos (tel: y Google Maps en otra pestaña) en lugar de manejadores de clic: sin JS de cliente.
  const telHref = toTelHref(car.dealershipPhone);
  const mapQuery = latitude !== undefined && longitude !== undefined ? `${latitude},${longitude}` : address;
  const hours = [
    ["Lunes a Viernes", car.dealershipHoursWeekdays],
    ["Sábado", car.dealershipHoursSaturday],
    ["Domingo", car.dealershipHoursSundayStatus],
  ].filter(([, value]) => value);

  if (!name && !telHref && !mapQuery && hours.length === 0) return null;

  return (
    <div className="flex flex-col items-center min-h-[300px] md:only:col-span-2 bg-white p-6 rounded-lg border shadow-md">
      {name && <h3 className="text-xl font-semibold mb-1">{name}</h3>}
      {address && <p className="text-sm text-muted-foreground mb-4">{address}</p>}

      {hours.length > 0 && (
        <div className="space-y-1 text-sm mb-4">
          {hours.map(([days, value]) => (
            <p key={days}><strong>{days}:</strong> {value}</p>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        {telHref && (
          <Button variant="outline" className="min-h-11 sm:flex-1" asChild>
            <a href={telHref} aria-label={name ? `Llamar a ${name}` : "Llamar al concesionario"}>
              <Phone aria-hidden="true" className="mr-2 h-4 w-4" /> Llamar
            </a>
          </Button>
        )}
        {mapQuery && (
          <Button className="min-h-11 sm:flex-1" asChild>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Cómo llegar ${name ? `a ${name}` : "al concesionario"} (se abre en una pestaña nueva)`}
            >
              Cómo llegar
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
