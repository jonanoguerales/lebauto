import { buildPageMetadata } from '@/core/seo/metadata';
import { Renting } from '@/pods/renting';

export const metadata = buildPageMetadata({
  title: 'Renting de Coches Flexibles | Sin Entrada y Todo Incluido',
  description: 'Descubre nuestras ofertas de renting para particulares y empresas. Estrena coche nuevo con una cuota mensual fija que lo incluye todo: seguro, mantenimiento, impuestos y más.',
  path: '/renting',
});

export default function RentingPage() {
  return <Renting />;
}
