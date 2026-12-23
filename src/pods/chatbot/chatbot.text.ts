/** Minúsculas, sin tildes ni signos y con un espacio entre palabras: «¿Garantía?» → «garantia». */
export function normalizeText(text: string): string {
  return stripAccents(text).replace(/[^a-z0-9]+/g, " ").trim();
}

export function stripAccents(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "");
}

/** Expresión para buscar palabras o frases enteras en un texto normalizado, nunca trozos («hora» no está en «ahora»). */
export function wholeWords(pattern: string): RegExp {
  return new RegExp(`\\b(?:${pattern})\\b`);
}

/** Se añade al mensaje de los pasos que abren una página: el chat queda delante y es modal. */
export const CHAT_STAYS = "Cierra el chat para mirar con calma: la conversación se queda aquí.";
