"use client";
import { useEffect, useState, type ReactNode } from "react";

// Isla mínima de los testimonios: solo el índice activo, el avance cada 5 s y los puntos. Las tarjetas llegan ya
// renderizadas en el servidor (`slides`), así que su contenido no viaja como JS de cliente.
export function TestimonialsCarousel({ slides }: { slides: { id: number; card: ReactNode }[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div className="max-w-4xl mx-auto relative">
      <div className="relative overflow-hidden min-h-[480px] sm:min-h-[370px] md:min-h-[270px] lg:min-h-[240px]">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute top-0 left-0 w-full transition-all duration-700 ease-in-out p-2 ${
              index === activeIndex
                ? "opacity-100 translate-x-0"
                : index < activeIndex
                ? "opacity-0 -translate-x-full"
                : "opacity-0 translate-x-full"
            }`}
          >
            {slide.card}
          </div>
        ))}
      </div>

      <div className="flex justify-center mt-2 space-x-2">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => setActiveIndex(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === activeIndex ? "bg-lebauto-accent scale-125 bg-[#FFC107]" : "bg-gray-300"
            }`}
            aria-label={`Ver testimonio ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
