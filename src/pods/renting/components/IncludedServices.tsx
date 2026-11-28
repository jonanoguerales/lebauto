import { Card, CardContent, CardHeader, CardTitle } from '@/common/components/ui/card';
import type { RentingFeature } from '../renting.vm';

interface IncludedServicesProps {
  services: RentingFeature[];
}

export function IncludedServices({ services }: IncludedServicesProps) {
  return (
    <section className="py-20">
      <div className="container mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold mb-4">Una Cuota, Todo Incluido</h2>
          <p className="text-lg text-muted-foreground">
            Olvídate de los imprevistos. Tu cuota mensual de renting en Lebauto lo cubre todo para tu tranquilidad.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4">
                  <service.icon className="h-7 w-7 text-primary" />
                </div>
                <CardTitle>{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{service.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}