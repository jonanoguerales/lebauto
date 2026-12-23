import { Card, CardContent } from "@/common/components/ui/card"
import { MapPin, Phone, Clock } from "lucide-react"
import type { BusinessLocation } from "@/core/business/locations"
import { ScrollCarousel } from "./ScrollCarousel"

// Server Component: las tarjetas de los centros van en el HTML; solo el carrusel (flechas y puntos) es isla.
export function LocationsSection({ locations }: { locations: BusinessLocation[] }) {
  return (
    <section className="pb-20">
      <div className="container mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Encuentra tu centro Lebauto</h2>
        <ScrollCarousel
          label="Centros Lebauto"
          arrowsClassName="hidden md:flex"
          trackClassName="md:mx-auto md:max-w-[86%] lg:max-w-[91%]"
          slideClassName="basis-[85%] sm:basis-[65%] md:basis-[48%] lg:basis-[32%]"
          items={locations.map((location) => ({ id: location.id, content: <LocationCard location={location} /> }))}
        />
      </div>
    </section>
  )
}

function LocationCard({ location }: { location: BusinessLocation }) {
  return (
    <Card className="h-full">
      <CardContent className="p-6">
        <h3 className="text-2xl font-bold mb-4">{location.city}</h3>

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Phone className="h-5 w-5 text-gray-500 mt-0.5" />
            <div>
              <p className="text-gray-500 font-medium mb-1">Teléfono comercial</p>
              <p>{location.phone}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
            <div>
              <p className="text-gray-500 font-medium mb-1">Ver ubicación</p>
              <p>{location.address}</p>
              <p>{location.addressLine2}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-gray-500 mt-0.5" />
            <div>
              <p className="text-gray-500 font-medium mb-1">Horario</p>
              {location.hours.map((hour, i) => (
                <p key={i}>{hour}</p>
              ))}
              {location.hoursWeekend.map((hour, i) => (
                <p key={i}>{hour}</p>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

