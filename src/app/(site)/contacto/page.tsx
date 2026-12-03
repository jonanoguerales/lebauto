import type { Metadata } from "next";
import { Contact } from "@/pods/contact";

export const metadata: Metadata = {
  title: "Contacto | Lebauto Concesionario",
  description:
    "Ponte en contacto con Lebauto para cualquier consulta sobre nuestros coches de segunda mano y ocasión.",
  openGraph: {
    title: "Contacto | Lebauto Concesionario",
    description:
      "Consulta con nuestro equipo sobre cualquier vehículo de nuestro catálogo de segunda mano y ocasión.",
  },
};

export default function ContactPage() {
  return <Contact />;
}
