import type { Metadata } from "next";
import { HomeContainer } from "@/pods/home";

export const metadata: Metadata = {
  title:
    "Lebauto | Concesionario de Coches Eléctricos y de Segunda Mano | Vehículos Sostenibles",
  description:
    "Compra tu coche de segunda mano, ocasión, eléctricos o Km 0 en Lebauto. Vehículos revisados, con garantía y financiación. Ofrecemos soluciones de carga, financiación especializada y asesoramiento en ayudas y subvenciones para la movilidad sostenible.",
  keywords: [
    "coches segunda mano",
    "coches km0",
    "concesionario coches",
    "Lebauto",
    "coches eléctricos",
    "vehículos segunda mano",
    "cargadores eléctricos",
    "concesionario sostenible",
    "km0",
    "financiación vehículos eléctricos",
    "ayudas movilidad eléctrica",
    "concesionario de coches eléctricos",
  ],
  openGraph: {
    title:
      "Lebauto | Concesionario de Coches Eléctricos y de Segunda Mano | Vehículos Sostenibles",
    description:
      "Compra tu coche de segunda mano, ocasión, eléctricos o Km 0 en Lebauto. Vehículos revisados, con garantía y financiación. Ofrecemos soluciones de carga, financiación especializada y asesoramiento en ayudas y subvenciones para la movilidad sostenible.",
    type: "website",
    locale: "es_ES",
    url: "https://lebauto.vercel.app",
  },
};

export default function HomePage() {
  return <HomeContainer />;
}
