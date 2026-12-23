import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

// T-22f5 · AC-36 (specs/001-lebauto.md): al cerrar un diálogo el foco vuelve a quien lo abrió o a un elemento cercano.
// Árbol mínimo con lo que usa el helper (los tests corren sin DOM).
class Node {
  parentElement: Node | null = null;
  children: Node[] = [];
  disabled = false;
  isRoot = false;
  constructor(public tag: string, public name = "", public attrs: Record<string, string> = {}) {}
  add(...nodes: Node[]) {
    for (const node of nodes) node.parentElement = this;
    this.children.push(...nodes);
    return this;
  }
  remove() {
    const siblings = this.parentElement!.children;
    siblings.splice(siblings.indexOf(this), 1);
    this.parentElement = null;
  }
  get isConnected(): boolean {
    return this.isRoot || (this.parentElement?.isConnected ?? false);
  }
  sibling(step: number) {
    const siblings = this.parentElement?.children ?? [];
    return siblings[siblings.indexOf(this) + step] ?? null;
  }
  get nextElementSibling() { return this.sibling(1); }
  get previousElementSibling() { return this.sibling(-1); }
  matches(selector: string) {
    if (selector === ":disabled") return this.disabled;
    if (selector.startsWith("[role=")) return selector === `[role="${this.attrs.role}"]`;
    return selector.split(", ").includes(this.tag);
  }
  contains(node: Node | null): boolean {
    return node !== null && (node === this || this.contains(node.parentElement));
  }
  closest(selector: string): Node | null {
    return this.matches(selector) ? this : (this.parentElement?.closest(selector) ?? null);
  }
  querySelectorAll(selector: string): Node[] {
    return this.children.flatMap((child) => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]);
  }
  getAttribute(name: string) { return this.attrs[name] ?? null; }
  get ownerDocument() {
    return { getElementById: (id: string) => root.querySelectorAll("button").find((node) => node.attrs.id === id) ?? null };
  }
}

let root: Node;

// `return-focus` escucha los clics del documento al cargarse: se importa con uno simulado ya puesto.
const body = new Node("body");
const page = { activeElement: body as Node | null, body, addEventListener: (_: string, handler: typeof click) => { click = handler; } };
let click: (event: { target: Node }) => void = () => {};
vi.stubGlobal("Element", Node);
vi.stubGlobal("document", page);
const { currentOpener, rememberOpener } = await import("./return-focus");
afterAll(() => vi.unstubAllGlobals());

function table(names: string[]) {
  const rows = names.map((name) =>
    new Node("tr").add(new Node("button", `Editar ${name}`), new Node("button", `Eliminar ${name}`)),
  );
  const head = new Node("tr").add(new Node("button", "Ordenar"));
  root = new Node("main").add(new Node("button", "Añadir"), new Node("table").add(new Node("thead").add(head), new Node("tbody").add(...rows)));
  root.isRoot = true;
  return rows;
}

const remember = (opener: Node) => {
  const target = rememberOpener(opener as unknown as Element);
  return () => (target() as unknown as Node | null)?.name ?? null;
};

describe("rememberOpener (T-22f5 AC-36)", () => {
  it("vuelve al control que abrió el diálogo", () => {
    const rows = table(["A", "B"]);
    expect(remember(rows[0].children[1])()).toBe("Eliminar A");
  });

  it("desde una opción de menú, vuelve al botón del menú aunque la opción ya no exista", () => {
    const rows = table(["A"]);
    rows[0].children[0].attrs.id = "menu-a";
    const option = new Node("div", "Editar");
    const menu = new Node("div", "", { role: "menu", "aria-labelledby": "menu-a" }).add(option);
    root.add(menu);
    const target = remember(option);
    menu.remove();
    expect(target()).toBe("Editar A");
  });

  it("si se elimina la fila, va al mismo control de la siguiente y, si era la última, de la anterior", () => {
    const rows = table(["A", "B", "C"]);
    const fromB = remember(rows[1].children[1]);
    const fromC = remember(rows[2].children[1]);
    rows[1].remove();
    expect(fromB()).toBe("Eliminar C");
    const fromLast = remember(rows[2].children[1]);
    rows[2].remove();
    expect(fromLast()).toBe("Eliminar A");
    // Sus dos vecinas ya no están: el primer control de la tabla que queda.
    expect(fromC()).toBe("Editar A");
  });

  it("si quien lo abrió está desactivado al cerrar, va a la fila vecina", () => {
    const rows = table(["A", "B"]);
    const target = remember(rows[0].children[1]);
    rows[0].children[1].disabled = true;
    expect(target()).toBe("Eliminar B");
  });

  it("se salta los controles desactivados", () => {
    const rows = table(["A", "B"]);
    const target = remember(rows[0].children[1]);
    rows[1].children[1].disabled = true;
    rows[0].remove();
    expect(target()).toBe("Editar B");
  });

  it("sin filas, va a la cabecera de la tabla", () => {
    const rows = table(["A"]);
    const target = remember(rows[0].children[1]);
    rows[0].remove();
    expect(target()).toBe("Ordenar");
  });
});

describe("currentOpener (T-22f5 AC-36)", () => {
  const opener = () => (currentOpener() as unknown as Node | null)?.name ?? null;
  let edit: Node;
  let remove: Node;

  beforeEach(() => {
    [edit, remove] = table(["A"])[0].children;
    click({ target: new Node("div") });
    page.activeElement = body;
  });

  it("sin clics previos (teclado), es el control con el foco", () => {
    page.activeElement = edit;
    expect(opener()).toBe("Editar A");
  });

  it("si el control pulsado tiene el foco, es ese, también al pulsar su icono", () => {
    const icon = new Node("svg");
    edit.add(icon);
    click({ target: icon });
    page.activeElement = edit;
    expect(opener()).toBe("Editar A");
  });

  it("Safari: con el foco en `<body>` o en un antecesor del botón pulsado, es el botón", () => {
    click({ target: remove });
    expect(opener()).toBe("Eliminar A");
    root.name = "main";
    page.activeElement = root;
    expect(opener()).toBe("Eliminar A");
  });

  it("tras un clic en otro control, al abrir con el teclado es el que tiene el foco", () => {
    click({ target: remove });
    page.activeElement = edit;
    expect(opener()).toBe("Editar A");
  });

  it("sin foco ni clic en un control, no hay ninguno", () => {
    expect(opener()).toBeNull();
  });
});
