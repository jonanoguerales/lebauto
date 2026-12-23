"use client";

import { useState } from "react";
import { Button } from "@/common/components/ui/button";
import {
  CARD_FINANCING_MONTHS,
  FINANCING_TAE,
  FINANCING_TERMS,
  type FinancingTerm,
  formatMonthlyPayment,
  formatTae,
  getFinancedAmount,
} from "@/common/helpers/financing";
import { formatPrice } from "@/common/helpers/format-price";
import Link from "next/link";
import { ContactReasonLink } from "./ContactReasonLink";

// Isla de cliente (el plazo elegido cambia la cuota y la nota). Recibe solo los dos precios que usa
// para no serializar la ficha entera en el payload de la página.
interface CarFinancingSimulatorProps {
  price: number;
  financePrice?: number;
}

export default function CarFinancingSimulator({ price, financePrice }: CarFinancingSimulatorProps) {
  // Plazo elegido por el usuario; hasta entonces, el de partida (y no se anuncia nada).
  const [chosenMonths, setChosenMonths] = useState<FinancingTerm | null>(null);
  const selectedMonths = chosenMonths ?? CARD_FINANCING_MONTHS;
  const priceToFinance = getFinancedAmount({ price, financePrice });
  const financingDiscount = price - priceToFinance;
  // Estado derivado: la cuota se calcula en render a partir del plazo elegido y del precio.
  const paymentText = formatMonthlyPayment(priceToFinance, selectedMonths);

  return (
    <div className="space-y-6 pt-6 border-t">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8 text-slate-800">
          Elige la cuota que mejor se te adapta
        </h2>
        <div className="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-12 items-center">
          <div className="flex flex-col items-center">
            <p id="financing-period-label" className="text-sm text-muted-foreground mb-2">Periodo de financiación:</p>
            <div role="group" aria-labelledby="financing-period-label" className="flex justify-center gap-2 mb-8 flex-wrap">
              {FINANCING_TERMS.map((months) => (
                <Button
                  key={months}
                  type="button"
                  aria-pressed={selectedMonths === months}
                  variant={selectedMonths === months ? "default" : "outline"}
                  onClick={() => { if (months !== selectedMonths) setChosenMonths(months); }}
                  className={`min-h-11 min-w-11 px-4 py-2 rounded-md ${selectedMonths === months ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                >
                  {months}<span className="sr-only"> meses</span>
                </Button>
              ))}
            </div>
            <div className="bg-slate-100 rounded-full w-48 h-48 sm:w-56 sm:h-56 flex flex-col items-center justify-center text-center p-4 shadow-sm">
              <p className="text-sm text-slate-600 mb-1">Tu cuota mensual</p>
              <p className="text-4xl sm:text-5xl font-bold text-blue-600">
                {paymentText}
              </p>
            </div>
            <p role="status" className="sr-only">
              {chosenMonths && `Cuota mensual: ${paymentText} a ${chosenMonths} meses`}
            </p>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-lg shadow-md border">
            <h3 className="text-xl font-semibold mb-6">Tu financiación orientativa</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Precio al contado</span>
                <span>{formatPrice(price)} €</span>
              </div>
              {financingDiscount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Descuento financiación</span>
                  <span>-{formatPrice(financingDiscount)} €</span>
                </div>
              )}
              <div className="flex justify-between font-semibold border-t pt-3 mt-3">
                <span>Precio con las condiciones de financiación</span>
                <span>{formatPrice(priceToFinance)} €</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-6">
              *Sin entrada · {selectedMonths} meses · TAE {formatTae(FINANCING_TAE)}. Cuota orientativa: no es una oferta
              vinculante. La financiación está condicionada al estudio y la aprobación de la entidad financiera colaboradora.
            </p>
            <div className="mt-6 text-sm">
              <span>¿Qué es la garantía premium? </span>
              <Link href="/contacto" className="text-blue-600 hover:underline font-medium">
                Pregúntanos
              </Link>
            </div>
            <Button size="lg" className="w-full mt-6 bg-yellow-400 text-black hover:bg-yellow-500 font-semibold" asChild>
              <ContactReasonLink reason="financing">QUIERO ESTA FINANCIACIÓN</ContactReasonLink>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}