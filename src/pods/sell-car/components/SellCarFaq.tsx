import type { SellCarFaqItem } from "../sell-car.vm";

interface Props {
  items: SellCarFaqItem[];
}

export function SellCarFaq({ items }: Props) {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Preguntas frecuentes</h2>

          <div className="space-y-6">
            {items.map((faq) => (
              <div key={faq.question} className="bg-white p-6 rounded-xl shadow-xs border border-gray-100">
                <h3 className="text-lg font-bold mb-2">{faq.question}</h3>
                <p className="text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
