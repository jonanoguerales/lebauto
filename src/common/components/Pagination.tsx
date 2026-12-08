import Link from "next/link";
import type { Route } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/common/components/ui/button";
import { cn } from "@/common/helpers/cn";
import { getPageItems } from "@/common/helpers/pagination";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  /** URL de cada página: son enlaces de verdad, así que la paginación funciona sin JavaScript. */
  pageHref: (page: number) => Route;
}

// Objetivo táctil de 44 px (D-23). La página actual va además subrayada: no depende solo del fondo (forced-colors).
const item = "size-11 aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4";

// Paginación con enlaces: `nav` con su nombre, lista de páginas y la actual con aria-current.
export function Pagination({ currentPage, totalPages, pageHref }: PaginationProps) {
  if (totalPages <= 1) return null;

  // Anterior y siguiente solo existen si hay página a la que ir: un control desactivado no se anunciaría bien.
  const step = (page: number, label: string, icon: React.ReactNode) =>
    page >= 1 &&
    page <= totalPages && (
      <li>
        <Link href={pageHref(page)} className={cn(buttonVariants({ variant: "outline" }), item)}>
          <span className="sr-only">{label}</span>
          {icon}
        </Link>
      </li>
    );

  return (
    <nav aria-label="Paginación" className="flex justify-center py-6">
      <ul className="flex flex-wrap items-center justify-center gap-1">
        {step(currentPage - 1, "Página anterior", <ChevronLeft aria-hidden="true" />)}
        {getPageItems(currentPage, totalPages).map((page, index) => (
          <li key={page === "ellipsis" ? `ellipsis-${index}` : page}>
            {page === "ellipsis" ? (
              <span aria-hidden="true" className="px-2">…</span>
            ) : (
              <Link
                href={pageHref(page)}
                aria-current={page === currentPage ? "page" : undefined}
                className={cn(buttonVariants({ variant: page === currentPage ? "default" : "outline" }), item)}
              >
                <span className="sr-only">Página </span>
                {page}
              </Link>
            )}
          </li>
        ))}
        {step(currentPage + 1, "Página siguiente", <ChevronRight aria-hidden="true" />)}
      </ul>
    </nav>
  );
}
