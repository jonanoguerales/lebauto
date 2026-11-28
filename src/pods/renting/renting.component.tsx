import { FeaturedOffers } from "./components/FeaturedOffers";
import { FinalCta } from "./components/FinalCta";
import { IncludedServices } from "./components/IncludedServices";
import { RentingFaq } from "./components/RentingFaq";
import { RentingHero } from "./components/RentingHero";
import { RentingProcess } from "./components/RentingProcess";
import { faqItems, featuredOffers, includedServices, processSteps } from "./renting.data";

// Contenido estático: no hay container porque no hay datos remotos que cargar.
export function Renting() {
  return (
    <div className="bg-background">
      <RentingHero />
      <RentingProcess steps={processSteps} />
      <IncludedServices services={includedServices} />
      <FeaturedOffers offers={featuredOffers} />
      <RentingFaq items={faqItems} />
      <FinalCta />
    </div>
  );
}
