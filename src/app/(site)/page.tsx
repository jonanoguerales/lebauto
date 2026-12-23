import { buildPageMetadata } from "@/core/seo/metadata";
import { HomeContainer } from "@/pods/home";

export const metadata = buildPageMetadata({
  title: {
    absolute: "Lebauto | Concesionario de Coches Eléctricos y de Segunda Mano | Vehículos Sostenibles",
  },
  description:
    "Compra tu coche de segunda mano, ocasión, eléctricos o Km 0 en Lebauto. Vehículos revisados, con garantía y financiación. Ofrecemos soluciones de carga, financiación especializada y asesoramiento en ayudas y subvenciones para la movilidad sostenible.",
  path: "/",
});

export default function HomePage() {
  return <HomeContainer />;
}
