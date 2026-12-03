import type { SellCarFeature } from "../sell-car.vm";

interface Props {
  benefits: SellCarFeature[];
}

export function SellCarBenefits({ benefits }: Props) {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="p-8 rounded-xl bg-linear-to-br from-gray-50 to-gray-100 border border-gray-200 shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="bg-primary/10 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-6">
                <benefit.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
              <p className="text-gray-600">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
