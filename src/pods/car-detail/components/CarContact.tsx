import {
  CARD_FINANCING_MONTHS,
  financingNote,
  formatMonthlyPayment,
  getFinancedAmount,
} from "@/common/helpers/financing";
import { CAR_WARRANTY } from "@/core/business/warranty";
import { formatEuros } from "@/common/helpers/format-price";
import { getCarName, toTelHref } from "../car-contact.vm";
import type { CarDetail } from "../car-detail.vm";
import { Button } from "@/common/components/ui/button";
import { Card, CardContent } from "@/common/components/ui/card";
import { Phone, Mail, Calendar } from "lucide-react";
import { CarContactForm } from "./CarContactForm";
import { ContactReasonLink } from "./ContactReasonLink";

interface CarContactProps {
  car: CarDetail;
}

export default function CarContact({ car }: CarContactProps) {
  const telHref = toTelHref(car.dealershipPhone);

  return (
    <aside className="space-y-6" aria-label="Precio y contacto">
      <Card>
        <CardContent className="p-6">
          <PriceDetails car={car} />
          <div className="flex gap-2 pt-4">
            {telHref && (
              <Button className="flex-1" asChild>
                <a href={telHref} aria-label={`Llamar a ${car.dealershipName || "nuestro concesionario"}`}>
                  <Phone aria-hidden="true" className="mr-2 h-4 w-4" /> Llamar
                </a>
              </Button>
            )}
            <Button variant="outline" className="flex-1" asChild>
              <ContactReasonLink reason="information" aria-label="Email: escríbenos con el formulario">
                <Mail aria-hidden="true" className="mr-2 h-4 w-4" /> Email
              </ContactReasonLink>
            </Button>
          </div>
        </CardContent>
      </Card>

      <InformationCard car={car} />
      <AppointmentCard />
    </aside>
  );
}

function PriceDetails({ car }: { car: CarDetail }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-muted-foreground">Precio al contado</p>
        <p className="text-3xl font-bold">{formatEuros(car.price)}</p>
        {car.ivaDeductible && <p className="text-sm text-green-700">IVA deducible</p>}
      </div>
      <div className="pt-4 border-t">
        <p className="text-sm text-muted-foreground">Financiación desde</p>
        <div className="flex items-baseline gap-2">
          <p className="text-2xl font-bold text-primary">{formatMonthlyPayment(getFinancedAmount(car), CARD_FINANCING_MONTHS)}</p>
          <p className="text-sm text-muted-foreground">/mes*</p>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {financingNote(CARD_FINANCING_MONTHS)}
        </p>
      </div>
      <div className="pt-4 border-t">
        <p className="text-sm text-muted-foreground">Garantía</p>
        <p className="font-medium">{CAR_WARRANTY}</p>
      </div>
    </div>
  );
}

function InformationCard({ car }: { car: CarDetail }) {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 id="car-contact-title" className="text-lg font-semibold mb-4">Solicitar información</h2>
        <CarContactForm slug={car.slug ?? ""} carName={getCarName(car)} titleId="car-contact-title" />
      </CardContent>
    </Card>
  );
}

function AppointmentCard() {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold mb-4">Concertar cita</h2>
        <p className="text-sm text-muted-foreground mb-4">Reserva una cita para ver este vehículo en nuestro concesionario.</p>
        <Button variant="outline" className="w-full" asChild>
          <ContactReasonLink reason="appointment">
            <Calendar aria-hidden="true" className="mr-2 h-4 w-4" /> Reservar cita
          </ContactReasonLink>
        </Button>
      </CardContent>
    </Card>
  );
}
