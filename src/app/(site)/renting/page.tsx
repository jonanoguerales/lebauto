import { Renting } from '@/pods/renting';
import type { Metadata } from 'next';


export const metadata: Metadata = {
  title: 'Renting de Coches Flexibles | Sin Entrada y Todo Incluido - Lebauto',
  description: 'Descubre nuestras ofertas de renting para particulares y empresas. Estrena coche nuevo con una cuota mensual fija que lo incluye todo: seguro, mantenimiento, impuestos y más.',
  keywords: ['renting coches', 'renting particulares', 'renting empresas', 'coche por suscripción', 'renting sin entrada', 'ofertas renting', 'lebauto renting'],
};

export default function RentingPage() {
  return <Renting />;
}
