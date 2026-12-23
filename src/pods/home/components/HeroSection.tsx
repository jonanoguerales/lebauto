import { ebGaramond, montserrat } from "@/utils/fonts";
import { getImageProps } from "next/image";
import Link from "next/link";
import type { HomeHeroHighlight, HomeHeroLink } from "../home.vm";

interface HeroSectionProps {
  links: HomeHeroLink[];
  highlights: HomeHeroHighlight[];
}

// Imagen de fondo del hero con dirección de arte (móvil, escritorio y panorámica) optimizada por next/image con
// getImageProps. Es decorativa (el h1 y el lema dan el sentido), así que alt vacío. Es la imagen LCP: prioridad
// alta y carga inmediata, sin `preload` (la documentación de next/image desaconseja combinarlo con fetchPriority).
const heroCommon = { alt: "", sizes: "100vw", fetchPriority: "high", loading: "eager" } as const;
const { srcSet: heroMobile } = getImageProps({
  ...heroCommon,
  src: "/imgHome-mobile2.png",
  width: 1350,
  height: 1873,
}).props;
const { srcSet: heroUltrawide } = getImageProps({
  ...heroCommon,
  src: "/imgHome-ultrawide2.png",
  width: 3440,
  height: 1025,
}).props;
const { props: heroDesktop } = getImageProps({ ...heroCommon, src: "/imgHome2.png", width: 2461, height: 1200 });

export function HeroSection({ links, highlights }: HeroSectionProps) {
  return (
    <section className="relative h-svh flex overflow-hidden">
      <div className="absolute inset-0 z-0">
        <picture>
          <source media="(max-width: 1024px)" srcSet={heroMobile} sizes="100vw" />
          <source media="(min-width: 1980px) and (max-width: 3440px)" srcSet={heroUltrawide} sizes="100vw" />
          <img {...heroDesktop} alt="" className="object-cover w-full h-full" />
        </picture>
        <div className="absolute inset-0 bg-linear-to-t from-black/10 via-black/10 to-black/50" />
      </div>

      <div className="relative flex flex-col justify-between z-10 container mx-auto px-0 pb-0 pt-16 md:px-8 md:pb-12 md:pt-24 flex-1">
        <div className="max-w-2xl flex flex-col items-center gap-6 mt-2 md:mt-20 short:mt-4 ">
          <div className="flex flex-col items-center gap-1">
            <h1
              className={`${montserrat.className} text-4xl md:text-5xl lg:text-6xl text-center font-extrabold text-white`}
            >
              LEBAUTO
            </h1>
            <p
              className={`${ebGaramond.className} italic text-2xl md:text-3xl lg:text-5xl text-gray-200`}
            >
              La referencia en coches eléctricos
            </p>
          </div>
          <div className="flex items-center gap-2">
            {links.map((btn, index) => (
              <Link
                key={index}
                href={btn.href}
                className="inline-flex min-h-11 items-center justify-center bg-white text-black font-semibold px-4 py-2 text-base md:text-lg rounded-[0.5rem] hover:opacity-80 w-[100px] text-center"
                aria-label={btn.ariaLabel}
              >
                {btn.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 w-full gap-2 md:gap-6 mt-8 max-w-5xl mx-auto pb-6 px-4 md:p-0">
          {highlights.map((card, index) => (
            <div
              key={index}
              className="md:bg-black/40 backdrop-blur-xs p-2 md:p-6 rounded-xl flex items-center gap-4 text-white"
            >
              <div className="bg-white/10 p-3 rounded-full">
                <card.icon className="size-4 md:size-8 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-sm md:text-lg mb-1">
                  {card.title}
                </h2>
                <p className="text-gray-300 text-xs md:text-sm">
                  {card.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
