import type { UserData } from "./chatbot.vm";

// Formato mínimo de los mensajes de Lebi: **negrita**, _cursiva_ (o *cursiva*), saltos de línea y listas de un nivel. Se
// convierte en datos que pinta ChatText.tsx, nunca en HTML.

export type ChatInline = string | { tag: "strong" | "em"; children: ChatInline[] };

export type ChatBlock =
  | { type: "text"; lines: ChatInline[][] }
  /** Con `start`, numerada desde ese número. */
  | { type: "list"; start?: number; items: ChatInline[][] };

const WORD = String.raw`[\p{L}\p{N}]`;

/** Negrita (grupo 1) y cursivas (2 y 3). `\x` cuenta como una pieza: una marca escapada ni abre ni cierra. */
const inlinePattern = (orEnd: string) =>
  new RegExp(
    [
      String.raw`\\[\\*_.\-]`, // carácter escapado: se salta entero
      String.raw`\*\*(?=\S)((?:\\.|[^\\])+?)(?:(?<!\s)\*\*(?!\*)${orEnd})`,
      // Dentro de palabras no hay cursiva: ana_maria_lopez@…, 4*3*2.
      String.raw`(?<!${WORD}|\*)\*(?![\s*])((?:\\.|\*\*|[^\\*])+?)(?:(?<!\s)\*(?!${WORD}|\*)${orEnd})`,
      String.raw`(?<!${WORD}|_)_(?![\s_])((?:\\.|[^\\])+?)(?:(?<!\s)_(?!${WORD}|_)${orEnd})`,
    ].join("|"),
    "gu",
  );
const CLOSED = inlinePattern("");
const CLOSED_OR_UNFINISHED = inlinePattern("|$");

const unescape = (text: string) => text.replace(/\\([\\*_.-])/g, "$1");

function parseInline(source: string, partial: boolean): ChatInline[] {
  const nodes: ChatInline[] = [];
  let plainFrom = 0;
  const addPlain = (to: number) => {
    if (to > plainFrom) nodes.push(unescape(source.slice(plainFrom, to)));
  };
  for (const match of source.matchAll(partial ? CLOSED_OR_UNFINISHED : CLOSED)) {
    const [whole, bold, starItalic, italic] = match;
    const content = bold ?? starItalic ?? italic;
    if (content === undefined) continue;
    addPlain(match.index);
    plainFrom = match.index + whole.length;
    const isUnfinished = whole.endsWith(content) && plainFrom === source.length;
    nodes.push({ tag: bold === undefined ? "em" : "strong", children: parseInline(content, partial && isUnfinished) });
  }
  addPlain(source.length);
  return nodes;
}

/** Quita del final la marca que aún no se sabe qué será: `**`, el guion de una lista… Si cerraba algo, se cierra igual. */
const dropUnfinishedMark = (line: string) =>
  line.replace(/(?<!\\)((?:\\\\)*)(?:\*+|_+|\\)$/, "$1").replace(/^\s*(?:[-*]|\d+\.)\s*$/, "");

/** `partial`: el texto aún está llegando, así que lo que no se ha cerrado al final cuenta como cerrado. */
export function parseChatMarkup(source: string, partial = false): ChatBlock[] {
  const blocks: ChatBlock[] = [];
  const lines = source.split(/\r?\n/);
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
      const content = parseInline(item[2], isPartial);
      const start = item[1] === undefined ? undefined : Number(item[1]);
      if (last?.type === "list" && (last.start === undefined) === (start === undefined)) {
        last.items.push(content);
      } else {
        trimLastText();
        blocks.push({ type: "list", ...(start !== undefined && { start }), items: [content] });
      }
    } else if (last?.type === "text") {
      last.lines.push(parseInline(line.trimEnd(), isPartial));
    } else if (line.trim()) {
      blocks.push({ type: "text", lines: [parseInline(line.trimEnd(), isPartial)] });
    }
  });
  trimLastText();
  return blocks;
}

/** Texto ajeno dentro de un mensaje de Lebi: se verá tal cual, aunque lleve asteriscos o empiece como una lista. */
export function escapeMarkup(text: string): string {
  return text.replace(/[\\*_]|[-.](?=\s|$)/g, "\\$&");
}

/** Datos listos para citarlos en un mensaje. `faqAnswer` es texto nuestro y conserva su formato. */
export function quoteUserData(data: Readonly<UserData>): UserData {
  const quoted = Object.entries(data).map(([key, value]) => [
    key,
    typeof value === "string" && key !== "faqAnswer" ? escapeMarkup(value) : value,
  ]);
  return Object.fromEntries(quoted);
}
