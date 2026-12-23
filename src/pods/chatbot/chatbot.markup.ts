import type { Route } from "next";
import type { UserData } from "./chatbot.vm";

// Formato mínimo de los mensajes de Lebi: **negrita**, _cursiva_ (o *cursiva*), [enlaces](/ruta), saltos de línea y
// listas de un nivel. Se convierte en datos que pinta ChatText.tsx, nunca en HTML.

export type ChatInline =
  | string
  | { tag: "strong" | "em"; children: ChatInline[] }
  | { tag: "a"; href: Route; children: ChatInline[] };

export type ChatBlock =
  | { type: "text"; lines: ChatInline[][] }
  /** Con `start`, numerada desde ese número. */
  | { type: "list"; start?: number; items: ChatInline[][] };

/** Por encima se enseña sin formato: el coste de buscar marcas sin cerrar crece con el cuadrado de la longitud. */
const MAX_FORMATTED_LENGTH = 6_000;

/**
 * Únicos destinos de un enlace. La IA escribe estos mensajes: cualquier otro se queda en texto. Sin `%` ni puntos: «%2e%2e» es
 * «..» para el navegador, y las fichas no los llevan. Las de cargadores no se admiten: la IA no las conoce y las inventaría.
 */
const LINK_TARGET = /^\/(?:coches-segunda-mano(?:\/[\w-]+)?|cargadores|renting|contacto|gestion-de-venta)$/;

const WORD = String.raw`[\p{L}\p{N}]`;

/** Enlace (grupos 1 y 2), negrita (3) y cursivas (4 y 5). `\x` cuenta como una pieza: una marca escapada ni abre ni cierra. */
const inlinePattern = (orEnd: string) =>
  new RegExp(
    [
      String.raw`\\[\\*_.\-[]`, // carácter escapado: se salta entero
      String.raw`(?:https?:\/\/|www\.)(?:\\.|[^\s*\\])+`, // dirección web: sus guiones bajos no son cursiva
      String.raw`\[((?:\\.|[^[\]\\])+)(?:\]\(([^\s()]*)\)${orEnd && String.raw`|\](?:\([^\s()]*)?$|$`})`,
      String.raw`\*\*(?=\S)((?:\\.|[^\\])+?)(?:(?<!\s)\*\*(?!\*)${orEnd})`,
      // Dentro de palabras no hay cursiva: ana_maria_lopez@…, 4*3*2.
      String.raw`(?<!${WORD}|\*)\*(?![\s*])((?:\\.|\*\*|[^\\*])+?)(?:(?<!\s)\*(?!${WORD}|\*)${orEnd})`,
      String.raw`(?<!${WORD}|_)_(?![\s_])((?:\\.|[^\\])+?)(?:(?<!\s)_(?!${WORD}|_)${orEnd})`,
    ].join("|"),
    "gu",
  );
const CLOSED = inlinePattern("");
const CLOSED_OR_UNFINISHED = inlinePattern("|$");

const unescape = (text: string) => text.replace(/\\([\\*_.[-])/g, "$1");

function parseInline(source: string, partial: boolean): ChatInline[] {
  const nodes: ChatInline[] = [];
  let plainFrom = 0;
  const addPlain = (to: number) => {
    if (to > plainFrom) nodes.push(unescape(source.slice(plainFrom, to)));
  };
  for (const match of source.matchAll(partial ? CLOSED_OR_UNFINISHED : CLOSED)) {
    const [whole, label, target, bold, starItalic, italic] = match;
    const content = label ?? bold ?? starItalic ?? italic;
    if (content === undefined) continue;
    addPlain(match.index);
    plainFrom = match.index + whole.length;
    const isUnfinished = whole.endsWith(content) && plainFrom === source.length;
    const children = parseInline(content, partial && isUnfinished);
    if (label === undefined) nodes.push({ tag: bold === undefined ? "em" : "strong", children });
    else if (target && LINK_TARGET.test(target)) nodes.push({ tag: "a", href: target as Route, children });
    else nodes.push(...children);
  }
  addPlain(source.length);
  return nodes;
}

/** Quita del final la marca que aún no se sabe qué será: `**`, el guion de una lista… Si cerraba algo, se cierra igual. */
const dropUnfinishedMark = (line: string) =>
  line.replace(/(?<!\\)((?:\\\\)*)(?:\*+|_+|\\|\[)$/, "$1").replace(/^\s*(?:[-*]|\d+\.)\s*$/, "");

/** `partial`: el texto aún está llegando, así que lo que no se ha cerrado al final cuenta como cerrado. */
export function parseChatMarkup(source: string, partial = false): ChatBlock[] {
  const blocks: ChatBlock[] = [];
  const lines = source.split(/\r?\n/);
  const inline = source.length > MAX_FORMATTED_LENGTH ? (text: string) => (text ? [unescape(text)] : []) : parseInline;
  const trimLastText = () => {
    const last = blocks.at(-1);
    while (last?.type === "text" && last.lines.at(-1)?.length === 0) last.lines.pop();
  };

  lines.forEach((rawLine, index) => {
    const isPartial = partial && index === lines.length - 1;
    const line = isPartial ? dropUnfinishedMark(rawLine) : rawLine;
    const item = /^\s*(?:[-*]|(\d+)\.)\s+(\S.*)$/.exec(line);
    const last = blocks.at(-1);
    if (item) {
      const content = inline(item[2], isPartial);
      const start = item[1] === undefined ? undefined : Number(item[1]);
      if (last?.type === "list" && (last.start === undefined) === (start === undefined)) {
        last.items.push(content);
      } else {
        trimLastText();
        blocks.push({ type: "list", ...(start !== undefined && { start }), items: [content] });
      }
    } else if (last?.type === "text") {
      last.lines.push(inline(line.trimEnd(), isPartial));
    } else if (line.trim()) {
      blocks.push({ type: "text", lines: [inline(line.trimEnd(), isPartial)] });
    }
  });
  trimLastText();
  return blocks;
}

/** Texto ajeno dentro de un mensaje de Lebi: se verá tal cual, aunque lleve asteriscos o empiece como una lista. */
export function escapeMarkup(text: string): string {
  return text.replace(/[\\*_[]|[-.](?=\s|$)/g, "\\$&");
}

/** Datos listos para citarlos en un mensaje. `faqAnswer` es texto nuestro y conserva su formato. */
export function quoteUserData(data: Readonly<UserData>): UserData {
  const quoted = Object.entries(data).map(([key, value]) => [
    key,
    typeof value === "string" && key !== "faqAnswer" ? escapeMarkup(value) : value,
  ]);
  return Object.fromEntries(quoted);
}
