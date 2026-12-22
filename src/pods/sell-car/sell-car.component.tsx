import { Toaster } from "@/common/components/ui/sonner";
import { SellCarBenefits } from "./components/SellCarBenefits";
import { SellCarFaq } from "./components/SellCarFaq";
import { SellCarFinalCta } from "./components/SellCarFinalCta";
import { SellCarHero } from "./components/SellCarHero";
import { SellCarSteps } from "./components/SellCarSteps";
import { ValuationRequest } from "./components/ValuationRequest";
import { sellBenefits, sellCarJsonLd, sellFaqItems, sellSteps } from "./sell-car.data";

// Contenido estático más la isla del formulario: no hay container porque no hay datos remotos que cargar.
export function SellCar() {
  return (
    <div className="min-h-screen bg-background scroll-smooth">
      <SellCarHero />
      <SellCarBenefits benefits={sellBenefits} />
      <SellCarSteps steps={sellSteps} />
      <ValuationRequest />
      <SellCarFaq items={sellFaqItems} />
      <SellCarFinalCta />
      {/* Avisos del formulario de tasación (AC-16): el Toaster solo se monta donde se usa (T-20a). */}
      <Toaster />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(sellCarJsonLd) }} />
    </div>
  );
}
