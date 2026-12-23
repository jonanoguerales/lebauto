import type { Route } from "next";
import type { useRouter } from "next/navigation";

type Router = Pick<ReturnType<typeof useRouter>, "push" | "replace">;

// Última página abierta por el chat: puede llegar mientras se busca la siguiente.
let lastOpened: string | null = null;

const currentPage = () => `${window.location.pathname}${window.location.search}`;

/** Abre la página de un paso. */
export function openChatPage(router: Router, href: Route): void {
  lastOpened = href;
  // Se navega también a la misma URL: anula otra navegación que venga de camino.
  if (href === currentPage()) router.replace(href, { scroll: false });
  else router.push(href);
}

/**
 * Dice si la persona se ha ido a otra página desde la llamada: ha pulsado un enlace (aunque aún no haya llegado) o la URL no
 * es la de entonces ni la que abrió el chat. Hasta `stop` escucha los clics.
 */
export function watchPage(): { hasLeft: () => boolean; stop: () => void } {
  const start = currentPage();
  let clickedLink = false;
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest("a[href]")) clickedLink = true;
  };
  document.addEventListener("click", onClick, true);
  return {
    hasLeft: () => clickedLink || ![start, lastOpened].includes(currentPage()),
    stop: () => document.removeEventListener("click", onClick, true),
  };
}
