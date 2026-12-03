import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/common/components/ui/accordion";
import { Card } from "@/common/components/ui/card";
import type { ContactFaqItem } from "../contact.vm";

interface Props {
  items: ContactFaqItem[];
}

// Server Component: la interactividad la pone el Accordion de shadcn, que ya es una isla `'use client'`.
export function ContactFaq({ items }: Props) {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Preguntas frecuentes</h2>
            <p className="text-lg text-muted-foreground">
              Encuentra respuestas a las preguntas más comunes sobre nuestros
              servicios y horarios.
            </p>
          </div>
          <Card className="shadow-xs border" role="region" aria-labelledby="faq-title">
            <h2 id="faq-title" className="sr-only">Preguntas Frecuentes</h2>
            <Accordion type="single" collapsible className="w-full">
              {items.map((item, index) => (
                <AccordionItem key={item.question} value={`item-${index}`}>
                  <AccordionTrigger className="text-left px-6 py-4">{item.question}</AccordionTrigger>
                  <AccordionContent className="px-6 pb-4">{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Card>
        </div>
      </div>
    </section>
  );
}
