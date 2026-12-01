import { BrandGrid } from "./components/BrandGrid";
import { CategoriesSection } from "./components/CategoriesSection";
import { ChargersAdvisorBanner } from "./components/ChargersAdvisorBanner";
import { DudasAdvisorBanner } from "./components/DudasAdvisorBanner";
import { ElectricChargersSection } from "./components/ElectricChargersSection";
import { ElectricVehiclesSection } from "./components/ElectricVehiclesSection";
import { HeroSection } from "./components/HeroSection";
import { LocationsSection } from "./components/LocationsSection";
import { RentingBanner } from "./components/RentingBanner";
import { SavingsCalculator } from "./components/SavingsCalculator";
import { SellYourCarSection } from "./components/SellYourCarSection";
import { SubsidiesSection } from "./components/SubsidiesSection";
import { TestimonialsSection } from "./components/TestimonialsSection";
import {
  brands,
  categories,
  heroHighlights,
  heroLinks,
  locations,
  organizationJsonLd,
  sellYourCarBenefits,
  subsidies,
  testimonials,
} from "./home.data";
import type { HomeCharger, HomeElectricVehicle } from "./home.vm";

interface HomeProps {
  electricVehicles: HomeElectricVehicle[];
  chargers: HomeCharger[];
}

// Portada: contenido estático más los coches eléctricos y cargadores que lee HomeContainer en el servidor.
export function Home({ electricVehicles, chargers }: HomeProps) {
  return (
    <>
      <HeroSection links={heroLinks} highlights={heroHighlights} />
      <ElectricVehiclesSection vehicles={electricVehicles} />
      <SavingsCalculator />
      <SubsidiesSection subsidies={subsidies} />
      {/* <ChatBot /> */}
      <SellYourCarSection benefits={sellYourCarBenefits} />
      <RentingBanner />
      <ElectricChargersSection chargers={chargers} />
      <ChargersAdvisorBanner />
      <BrandGrid brands={brands} />
      <CategoriesSection categories={categories} />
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
