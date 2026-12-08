export type PageItem = number | "ellipsis";

/**
 * Números de página que se enseñan (como mucho 5 huecos): todas si caben y, si no, la primera, la última y las
 * vecinas de la actual con «…» en los saltos. Ej.: 1 2 3 4 … 10 · 1 … 4 5 6 … 10 · 1 … 7 8 9 10.
 */
export function getPageItems(currentPage: number, totalPages: number, maxItems = 5): PageItem[] {
  if (totalPages <= maxItems) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const half = Math.floor(maxItems / 2);
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (currentPage <= half + 1) return [...range(1, maxItems - 1), "ellipsis", totalPages];
  if (currentPage >= totalPages - half) return [1, "ellipsis", ...range(totalPages - maxItems + 2, totalPages)];
  return [1, "ellipsis", ...range(currentPage - half + 1, currentPage + half - 1), "ellipsis", totalPages];
}
