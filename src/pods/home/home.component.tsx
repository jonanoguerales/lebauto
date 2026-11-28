import { BrandGrid } from "./components/BrandGrid";
import { ChargersAdvisorBanner } from "./components/ChargersAdvisorBanner";
import { DudasAdvisorBanner } from "./components/DudasAdvisorBanner";
import { ElectricChargersSection } from "./components/ElectricChargersSection";
import { ElectricVehiclesSection } from "./components/ElectricVehiclesSection";
import { HeroSection } from "./components/HeroSection";
import { LocationsSection } from "./components/LocationsSection";
import { RentingBanner } from "./components/RentingBanner";
import { SavingsCalculator } from "./components/SavingsCalculator";
import { SellYourCarSection } from "./components/SellYourCarSection";
import { TestimonialsSection } from "./components/TestimonialsSection";
import {
  brands,
  heroHighlights,
  heroLinks,
  locations,
  organizationJsonLd,
  sellYourCarBenefits,
  testimonials,
} from "./home.data";

// Portada: contenido estático salvo coches y cargadores, que aún se cargan en el cliente (T-10c los llevará a un
// container de servidor). Por eso de momento no hay container.
export function Home() {
  return (
    <>
      <HeroSection links={heroLinks} highlights={heroHighlights} />
      {/* <SearchSection /> */}
      <ElectricVehiclesSection />
      <SavingsCalculator />
      {/* <ChatBot /> */}
      <SellYourCarSection benefits={sellYourCarBenefits} />
      <RentingBanner />
      <ElectricChargersSection />
      <ChargersAdvisorBanner />
      <BrandGrid brands={brands} />
      <DudasAdvisorBanner />
      <TestimonialsSection testimonials={testimonials} />
      <LocationsSection locations={locations} />
      {/* <ContactButtons estado="desktop" /> */}
      {/* Datos estructurados para SEO; se escapa «<» como indica la guía de JSON-LD de Next.js. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
