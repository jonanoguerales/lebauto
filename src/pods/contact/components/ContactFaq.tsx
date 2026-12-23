import { FaqAccordion } from "@/common/components/FaqAccordion";
import { Card } from "@/common/components/ui/card";
import type { ContactFaqItem } from "../contact.vm";

interface Props {
  items: ContactFaqItem[];
}

export function ContactFaq({ items }: Props) {
  return (
    <section className="py-16" aria-labelledby="contact-faq-title">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 id="contact-faq-title" className="text-3xl font-bold mb-4">Preguntas frecuentes</h2>
            <p className="text-lg text-muted-foreground">
              Encuentra respuestas a las preguntas más comunes sobre nuestros
              servicios y horarios.
            </p>
          </div>
          <Card className="shadow-xs border">
            <FaqAccordion items={items} name="contact-faq" questionClassName="px-6" answerClassName="px-6" />
          </Card>
        </div>
      </div>
    </section>
  );
}
