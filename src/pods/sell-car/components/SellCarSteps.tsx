import type { SellCarFeature } from "../sell-car.vm";

interface Props {
  steps: SellCarFeature[];
}

export function SellCarSteps({ steps }: Props) {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold mb-4">¿Cómo funciona?</h2>
          <p className="text-lg text-gray-600">
            Nuestro proceso está diseñado para ser rápido, transparente y sin complicaciones para ti.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative bg-white p-8 rounded-xl shadow-xs border border-gray-100 hover:border-primary/20 hover:shadow-md transition-all"
            >
              <div className="absolute -top-5 -left-5 bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg">
                {index + 1}
              </div>
              <div className="bg-primary/10 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-6">
                <step.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
