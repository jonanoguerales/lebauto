import { FaqAccordion } from "@/common/components/FaqAccordion";
import type { RentingFaqItem } from "../renting.vm";

interface RentingFaqProps {
  items: RentingFaqItem[];
}

export function RentingFaq({ items }: RentingFaqProps) {
  return (
    <section className="py-20" aria-labelledby="renting-faq-title">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <h2 id="renting-faq-title" className="text-3xl font-bold mb-4">Preguntas Frecuentes sobre Renting</h2>
          <p className="text-lg text-muted-foreground">Resolvemos tus dudas más habituales.</p>
        </div>
        {/* `text-center`: la pregunta que ocupa dos líneas en móvil va centrada, como antes. */}
        <FaqAccordion items={items} name="renting-faq" questionClassName="text-center" answerClassName="text-base" />
      </div>
    </section>
  );
}