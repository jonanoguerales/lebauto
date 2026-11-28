import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/common/components/ui/carousel"
import { Card, CardContent } from "@/common/components/ui/card"
import { MapPin, Phone, Clock } from "lucide-react"
import type { HomeLocation } from "../home.vm"


export function LocationsSection({ locations }: { locations: HomeLocation[] }) {
  return (
    <section className="pb-20">
      <div className="container mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">Encuentra tu centro Lebauto</h2>
          <div className="relative overflow-hidden flex justify-center items-center">
            <Carousel
              className="w-full md:max-w-[88%] lg:max-w-[91%] static"
              opts={{
                align: "start",
                loop: true,
                containScroll: false,
              }}
            >
              <CarouselContent>
                {locations.map((location) => (
                  <CarouselItem key={location.id} className="md:basis-[48%] lg:basis-[32%] sm:basis-[65%] basis-[85%]">
                    <LocationCard location={location} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden md:flex left-2 z-10" />
              <CarouselNext className="hidden md:flex right-2 z-10" />
            </Carousel>
          </div>
      </div>
    </section>
  )
}

function LocationCard({ location }: { location: HomeLocation }) {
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

