// Vista del listado (lista o cuadrícula) sin store global: la elige el ancho y el usuario puede cambiarla.
export type CatalogView = "list" | "grid";

/** Vista que eligió el usuario y en qué tramo de ancho estaba (escritorio desde 1024 px) cuando la eligió. */
export interface CatalogViewChoice {
  view: CatalogView;
  desktop: boolean;
}

/**
 * Vista que se pinta. `desktop` es `null` en el servidor y durante la hidratación: lista, como el HTML inicial.
 * Por defecto, lista en escritorio y cuadrícula por debajo; la elección del usuario manda hasta que cambia el tramo
 * de ancho (al redimensionar vuelve a la vista por defecto del nuevo tramo, como antes con el store).
 */
export function resolveCatalogView(choice: CatalogViewChoice | null, desktop: boolean | null): CatalogView {
  if (desktop === null) return "list";
  if (choice && choice.desktop === desktop) return choice.view;
  return desktop ? "list" : "grid";
}
