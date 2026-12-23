const CONTROL = "a[href], button, input, select, textarea";

const isEnabled = (control: Element) => !control.matches(":disabled");

/**
 * Recuerda qué control abrió un diálogo y devuelve una función que, al cerrarlo, dice a cuál debe volver el foco:
 * 1. El que lo abrió. Si era una opción de un menú, que ya no existe, el botón de ese menú.
 * 2. Si se ha eliminado su fila, el mismo control de la fila siguiente o, si era la última, de la anterior.
 * 3. Si no quedan filas, el primer control del contenedor más cercano que siga en la página (la cabecera de la tabla).
 * Los vecinos se apuntan al abrir: una fila ya eliminada no sabe dónde estaba.
 */
export function rememberOpener(opener: Element): () => HTMLElement | null {
  const menuButtonId = opener.closest('[role="menu"]')?.getAttribute("aria-labelledby");
  const origin = (menuButtonId && opener.ownerDocument.getElementById(menuButtonId)) || opener;

  const row = origin.closest("tr, li");
  const position = row ? [...row.querySelectorAll(CONTROL)].indexOf(origin) : -1;
  const neighbours = [row?.nextElementSibling, row?.previousElementSibling];
  const ancestors: Element[] = [];
  for (let el = origin.parentElement; el; el = el.parentElement) ancestors.push(el);

  return () => {
    if (origin.isConnected && isEnabled(origin)) return origin as HTMLElement;
    for (const neighbour of neighbours) {
      if (!neighbour?.isConnected) continue;
      const controls = [...neighbour.querySelectorAll<HTMLElement>(CONTROL)];
      const control = [controls[position], ...controls].find((el) => el && isEnabled(el));
      if (control) return control;
    }
    for (const ancestor of ancestors) {
      if (!ancestor.isConnected) continue;
      const control = [...ancestor.querySelectorAll<HTMLElement>(CONTROL)].find(isEnabled);
      if (control) return control;
    }
    return null;
  };
}

let lastClicked: Element | null = null;

// Safari no da el foco a un botón al pulsarlo con el ratón o el dedo, sino al antecesor que pueda recibirlo (en el dashboard,
// `<main tabIndex={-1}>`) o a `<body>`: ahí el control que abre el diálogo es el último pulsado.
if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (event) => {
      lastClicked = event.target instanceof Element ? event.target.closest(CONTROL) : null;
    },
    { capture: true },
  );
}

/** Control que está abriendo un diálogo: el que tiene el foco o, si lo tiene un antecesor del último pulsado (Safari), este. */
export function currentOpener(): Element | null {
  const active = document.activeElement;
  return active && active !== document.body && !active.contains(lastClicked) ? active : lastClicked;
}
