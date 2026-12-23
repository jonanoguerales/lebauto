"use client";

import { useState } from "react";
import { Button } from "@/common/components/ui/button";
import { formatPrice } from "@/common/helpers/format-price";
import Link from "next/link";
import { calculateMonthlyPayment } from "../car-detail.finance";

// Isla de cliente (el plazo elegido cambia la cuota y la TAE de la nota). Recibe solo los dos precios que usa
// para no serializar la ficha entera en el payload de la página.
interface CarFinancingSimulatorProps {
  price: number;
  financePrice?: number;
}

const financingPeriods = [
    { months: 72, interestRate: 0.0849, label: "72" },
    { months: 84, interestRate: 0.0875, label: "84" },
    { months: 96, interestRate: 0.0899, label: "96" },
    { months: 120, interestRate: 0.0949, label: "120" },
];

const DEFAULT_PERIOD = financingPeriods[financingPeriods.length - 1];

export default function CarFinancingSimulator({ price, financePrice }: CarFinancingSimulatorProps) {
  // Plazo elegido por el usuario; hasta entonces, el de partida (y no se anuncia nada).
  const [chosenPeriod, setChosenPeriod] = useState<typeof DEFAULT_PERIOD | null>(null);
  const selectedPeriod = chosenPeriod ?? DEFAULT_PERIOD;
  const priceToFinance = financePrice || price;
  const financingDiscount = price - priceToFinance;
  // Estado derivado: la cuota se calcula en render a partir del plazo elegido y del precio.
  const monthlyPayment = calculateMonthlyPayment(priceToFinance, selectedPeriod.interestRate, selectedPeriod.months);
  const paymentText = `${monthlyPayment > 0 ? formatPrice(Math.round(monthlyPayment)) : "---"} €`;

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
              {financingPeriods.map((period) => (
                <Button
                  key={period.months}
                  type="button"
                  aria-pressed={selectedPeriod.months === period.months}
                  variant={selectedPeriod.months === period.months ? "default" : "outline"}
                  onClick={() => { if (period !== selectedPeriod) setChosenPeriod(period); }}
                  className={`min-h-11 min-w-11 px-4 py-2 rounded-md ${selectedPeriod.months === period.months ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
                >
                  {period.label}<span className="sr-only"> meses</span>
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
              {chosenPeriod && `Cuota mensual: ${paymentText} a ${chosenPeriod.months} meses`}
            </p>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-lg shadow-md border">
            <h3 className="text-xl font-semibold mb-6">Tu oferta de financiación</h3>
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
              *Oferta de financiación no vinculante y condicionada al previo estudio y aprobación por parte de la entidad financiera colaboradora. TAE {selectedPeriod ? (selectedPeriod.interestRate * 100).toFixed(2) : 'N/A'}% para {selectedPeriod?.months || 'N/A'} meses.
            </p>
            <div className="mt-6 text-sm">
              <span>¿Qué es la garantía premium? </span>
              <Link href="/contacto" className="text-blue-600 hover:underline font-medium">
                Pregúntanos
              </Link>
            </div>
            <Button size="lg" className="w-full mt-6 bg-yellow-400 text-black hover:bg-yellow-500 font-semibold">
              QUIERO ESTA FINANCIACIÓN
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}