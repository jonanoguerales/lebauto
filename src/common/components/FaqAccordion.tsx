import { ChevronDown } from "lucide-react";
import { cn } from "@/common/helpers/cn";

export interface FaqAccordionItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqAccordionItem[];
  /** Nombre del grupo de <details>: el navegador deja una sola abierta. Único en la página. */
  name: string;
  questionClassName?: string;
  answerClassName?: string;
}

// Preguntas frecuentes con <details>/<summary> nativo (Modern Web Guidance · accordion): Server Component, se abre sin
// JavaScript y la búsqueda del navegador encuentra las respuestas cerradas. Las preguntas no llevan encabezado: dentro
// de <summary> los lectores de pantalla lo descartan; la sección se titula con su `h2`.
// La animación es mejora progresiva: solo con `motion-safe` y donde existe `interpolate-size`; si no, abre de golpe.
// `allow-discrete` va solo en `content-visibility`: en `height` retrasaría la apertura donde `auto` no se interpola.
export function FaqAccordion({ items, name, questionClassName, answerClassName }: FaqAccordionProps) {
  return items.map((item) => (
    <details
      key={item.question}
      name={name}
      className={cn(
        "group border-b [interpolate-size:allow-keywords]",
        "details-content:overflow-clip details-content:[contain:layout] not-open:details-content:h-0",
        "motion-safe:details-content:[transition:height_300ms_ease-out,content-visibility_300ms_allow-discrete]",
      )}
    >
      <summary
        className={cn(
          "flex min-h-11 cursor-pointer list-none items-center justify-between rounded-sm py-4 font-medium hover:underline focus-visible:outline-2 focus-visible:outline-foreground [&::-webkit-details-marker]:hidden",
          questionClassName,
        )}
      >
        {item.question}
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none size-4 shrink-0 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200"
        />
      </summary>
      <p className={cn("pb-4 text-sm", answerClassName)}>{item.answer}</p>
    </details>
  ));
}
