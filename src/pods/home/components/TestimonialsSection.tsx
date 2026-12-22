import Image from "next/image";
import type { HomeTestimonial } from "../home.vm";
import { TestimonialsCarousel } from "./TestimonialsCarousel";

// Sin 'use client': las tarjetas (texto, avatar y estrellas) se renderizan en el servidor y solo el carrusel
// (índice activo, avance automático y puntos) es isla de cliente.
export function TestimonialsSection({ testimonials }: { testimonials: HomeTestimonial[] }) {
  return (
    <section className="py-20">
      <div className="container mx-auto">
        <h2 className="text-2xl sm:text-3xl mx-auto w-full font-bold text-center mb-4">
          Las opiniones de nuestros clientes
        </h2>
        <TestimonialsCarousel
          slides={testimonials.map((testimonial) => ({
            id: testimonial.id,
            name: testimonial.name,
            card: <TestimonialCard testimonial={testimonial} />,
          }))}
        />
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: HomeTestimonial }) {
  return (
    <div className="h-full bg-white p-8 rounded-xl overflow-hidden shadow-lg border border-gray-100">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="shrink-0">
          {/* Decorativa: el nombre va justo al lado, así que alt vacío para no leerlo dos veces. */}
          <Image
            src={testimonial.avatar}
            alt=""
            width={80}
            height={80}
            sizes="80px"
            className="w-20 h-20 rounded-full object-cover border-4"
          />
        </div>
        <div className="grow text-center md:text-left">
          <p className="text-lg italic mb-4 text-muted-foreground">{`"${testimonial.quote}"`}</p>
          <div
            role="img"
            aria-label={`Valoración: ${testimonial.rating} de 5 estrellas`}
            className="flex items-center justify-center md:justify-start mb-2"
          >
            <Stars rating={testimonial.rating} />
          </div>
          <p className="font-bold">{testimonial.name}</p>
          <p className="text-sm">{testimonial.position}</p>
        </div>
      </div>
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return Array.from({ length: 5 }, (_, index) => (
    <svg
      key={index}
      aria-hidden="true"
      className={`w-5 h-5 ${index < rating ? "text-yellow-400" : "text-gray-300"}`}
      fill="currentColor"
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
    </svg>
  ));
}
