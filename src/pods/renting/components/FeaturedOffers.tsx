import { Button } from '@/common/components/ui/button';
import { Card, CardContent } from '@/common/components/ui/card';
import { Badge } from '@/common/components/ui/badge';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatEuros } from '@/common/helpers/format-price';
import type { RentingOffer } from '../renting.vm';

interface FeaturedOffersProps {
  offers: RentingOffer[];
}

export function FeaturedOffers({ offers }: FeaturedOffersProps) {
  return (
    <section id="ofertas-renting" className="py-20 bg-muted/30">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
          <div>
            <h2 className="text-3xl font-bold">Ofertas Destacadas de Renting</h2>
            <p className="text-muted-foreground mt-2">Encuentra la oferta perfecta para ti y empieza a disfrutar.</p>
          </div>
          <Button variant="outline" className="group" asChild>
            <Link href="/coches-segunda-mano?tipo=renting">
              Ver Todas las Ofertas
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {offers.map((offer) => (
            <Card key={offer.id} className="overflow-hidden group">
              <div className="relative h-48">
                <Image src={offer.image} alt={`${offer.brand} ${offer.model}`} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                <Badge className="absolute top-2 right-2">{offer.tag}</Badge>
              </div>
              <CardContent className="p-4">
                <h3 className="font-bold text-lg">{offer.brand} {offer.model}</h3>
                <p className="text-sm text-muted-foreground mb-4">{`Contrato de ${offer.term} meses`}</p>
                <div className="text-right">
                  <p className="text-sm">Desde</p>
                  <p className="text-2xl font-bold text-primary">{formatEuros(offer.fee)}<span className="text-base font-normal text-muted-foreground">/mes</span></p>
                  <p className="text-xs text-muted-foreground">IVA Incluido</p>
                </div>
                <Button className="w-full mt-4" asChild>
                  <Link href="/contacto">Me interesa</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}