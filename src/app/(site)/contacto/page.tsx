import { buildPageMetadata } from "@/core/seo/metadata";
import { Contact } from "@/pods/contact";

export const metadata = buildPageMetadata({
  title: "Contacto",
  description:
    "Ponte en contacto con Lebauto para cualquier consulta sobre nuestros coches de segunda mano y ocasión.",
  path: "/contacto",
});

export default function ContactPage() {
  return <Contact />;
}
