import { ContactFaq } from "./components/ContactFaq";
import { ContactHero } from "./components/ContactHero";
import { ContactMessage } from "./components/ContactMessage";
import { ContactVisit } from "./components/ContactVisit";
import { contactDetails, contactEmailHref, contactFaqItems, contactMapEmbedUrl, contactPhone } from "./contact.data";

// Contenido estático más la isla del formulario: no hay container porque no hay datos remotos que cargar (AC-14).
export function Contact() {
  return (
    <>
      <ContactHero phoneHref={contactPhone.href} emailHref={contactEmailHref} />
      <ContactMessage />
      <ContactVisit details={contactDetails} mapSrc={contactMapEmbedUrl} />
      <ContactFaq items={contactFaqItems} />
    </>
  );
}
