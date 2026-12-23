import { useId } from "react";
import { useWatch } from "react-hook-form";
import { Label } from "@/common/components/ui/label";
import { CARD_FINANCING_MONTHS, FINANCING_TAE, formatTae } from "@/common/helpers/financing";
import { formatPrice } from "@/common/helpers/format-price";
import { getMonthlyPayment } from "../../dashboard-vehicles.form";
import type { VehicleFormSectionProps } from "./vehicle-form.types";

// Cuota que se guardará con los precios escritos (AC-9). Aparte de PricingSection para que cada pulsación solo la repinte
// a ella. `aria-live="off"`: <output> es una región viva y anunciaría una cuota distinta con cada cifra que se teclea.
export function MonthlyPaymentOutput({ control }: VehicleFormSectionProps) {
  const id = useId();
  const [price, finance_price] = useWatch({ control, name: ["price", "finance_price"] });
  const payment = getMonthlyPayment({ price, finance_price });

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Cuota mensual</Label>
      <output id={id} aria-live="off" aria-describedby={`${id}-note`} className="flex min-h-10 items-center font-semibold">
        {payment > 0 ? formatPrice(payment) : "---"} €
      </output>
      <p id={`${id}-note`} className="text-sm text-muted-foreground">
        Se calcula sola: {CARD_FINANCING_MONTHS} meses, {formatTae(FINANCING_TAE)} TAE orientativa.
      </p>
    </div>
  );
}
