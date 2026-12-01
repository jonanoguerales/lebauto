import Image from "next/image";
import Link from "next/link";
import type { HomeCategory } from "../home.vm";

// Server Component: enlaces sin estado. Cada tarjeta es un único destino, así que el enlace envuelve la tarjeta y
// su nombre accesible es el título. La tarjeta es un <div> y no un <article>: Chromium no calcula el nombre del
// enlace a partir del contenido de un <article>, y el enlace se quedaba sin nombre. El dibujo es decorativo (alt vacío).
export function CategoriesSection({ categories }: { categories: HomeCategory[] }) {
  return (
    <section className="py-20" aria-labelledby="categories-title">
      <div className="container mx-auto">
        <h2 id="categories-title" className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 text-center">
          Nuestras categorías
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {categories.map((category) => (
            <li key={category.name}>
              <Link
                href={category.href}
                className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
              >
                <div className="relative h-36 overflow-hidden rounded-xl bg-gray-900 p-6 shadow-lg hover:bg-gray-700 motion-safe:transition-colors">
                  <h3 className="text-xl font-semibold text-white">{category.name}</h3>
                  <Image
                    src={category.image.src}
                    width={category.image.width}
                    height={category.image.height}
                    sizes={`${category.image.width}px`}
                    alt=""
                    className="absolute bottom-2 right-4 h-auto max-h-20 w-auto"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
