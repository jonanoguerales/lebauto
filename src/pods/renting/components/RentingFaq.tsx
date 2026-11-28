import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import type { RentingFaqItem } from "../renting.vm";

interface RentingFaqProps {
  items: RentingFaqItem[];
}

// Server Component: la interactividad la aporta la isla de shadcn (accordion.tsx ya es 'use client').
export function RentingFaq({ items }: RentingFaqProps) {
  return (
    <section className="py-20">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Preguntas Frecuentes sobre Renting</h2>
          <p className="text-lg text-muted-foreground">Resolvemos tus dudas más habituales.</p>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {items.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent className="text-base">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}