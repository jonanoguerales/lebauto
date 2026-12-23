import { JsonLd } from "@/common/components/JsonLd";
import { SellCarBenefits } from "./components/SellCarBenefits";
import { SellCarFaq } from "./components/SellCarFaq";
import { SellCarFinalCta } from "./components/SellCarFinalCta";
import { SellCarHero } from "./components/SellCarHero";
import { SellCarSteps } from "./components/SellCarSteps";
import { ValuationRequest } from "./components/ValuationRequest";
import { sellBenefits, sellFaqItems, sellSteps } from "./sell-car.data";
import { buildSellCarJsonLd } from "./sell-car.json-ld";

// Contenido estático más la isla del formulario: no hay container porque no hay datos remotos que cargar. El
// resultado del envío se muestra en el propio formulario, sin toasts (T-21b).
export function SellCar() {
  return (
    <div className="min-h-screen bg-background">
      <SellCarHero />
      <SellCarBenefits benefits={sellBenefits} />
      <SellCarSteps steps={sellSteps} />
      <ValuationRequest />
      <SellCarFaq items={sellFaqItems} />
      <SellCarFinalCta />

      <JsonLd data={buildSellCarJsonLd()} />
    </div>
  );
}
