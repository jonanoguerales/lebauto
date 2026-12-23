import { formatPrice } from "@/common/helpers/format-price";
import type { StockCarRow } from "./api/chatbot.assistant.api-model";
import { carName, carPath } from "./chatbot.assistant.mappers";
import { normalizeText, wholeWords } from "./chatbot.text";

// Los modelos a veces olvidan el enlace de un coche o copian mal su dirección. Aquí se comprueba con el stock (AC-21).

const CAR_LINK = /\[([^[\]\n]*)\]\((\/coches-segunda-mano\/[^\s()]*)\)/g;
/** Enlace que aún está llegando: se retiene hasta saber a dónde va. */
const UNFINISHED_LINK = /\[[^[\]\n]{0,150}(?:\](?:\([^\s()]{0,200})?)?$/;
const MAX_SUGGESTIONS = 5;

const modelKey = ({ brand, model }: StockCarRow) => normalizeText(`${brand} ${model}`);

/**
 * Coches que el texto nombra y no enlaza. Si el nombre vale para varios no se elige: salen todos, y su año y sus kilómetros
 * los distinguen. Si ya hay un enlace a uno de ese modelo, se entiende que se hablaba de él.
 */
export function findUnlinkedCars(answer: string, cars: StockCarRow[]): StockCarRow[] {
  const withFile = cars.filter((car) => car.slug);
  const linked = new Set(withFile.filter((car) => answer.includes(`](${carPath(car.slug!)})`)).map(modelKey));
  let words = normalizeText(answer.replace(CAR_LINK, " "));
  const named: StockCarRow[] = [];
  // Del nombre más largo al más corto, quitándolo del texto: «C3 Aircross» no es también un «C3».
  for (const key of [...new Set(withFile.map(modelKey))].sort((a, b) => b.length - a.length)) {
    if (!wholeWords(key).test(words)) continue;
    if (!linked.has(key)) {
      const sameModel = withFile.filter((car) => modelKey(car) === key);
      const sameVariant = sameModel.filter((car) => car.variant && wholeWords(normalizeText(carName(car))).test(words));
      named.push(...(sameVariant.length > 0 ? sameVariant : sameModel));
    }
    words = words.replaceAll(new RegExp(wholeWords(key), "g"), "|");
  }
  return cars.filter((car) => named.includes(car)).slice(0, MAX_SUGGESTIONS);
}

/** La respuesta según llega: deja sin enlace las fichas que no existen y, al final, añade las de los coches sin enlazar. */
export async function* linkStockCars(chunks: AsyncIterable<string>, cars: StockCarRow[]): AsyncGenerator<string, void, undefined> {
  const paths = new Set(cars.flatMap(({ slug }) => (slug ? [carPath(slug)] : [])));
  let answer = "";
  let pending = "";
  for await (const chunk of chunks) {
    const text = (pending + chunk).replace(CAR_LINK, (link, name, path) => (paths.has(path) ? link : name));
    pending = UNFINISHED_LINK.exec(text)?.[0] ?? "";
    const ready = text.slice(0, text.length - pending.length);
    answer += ready;
    if (ready) yield ready;
  }
  answer += pending;
  if (pending) yield pending;

  const unlinked = findUnlinkedCars(answer, cars);
  if (unlinked.length === 0) return;
  const links = unlinked.map((car) => `- [${carName(car)}](${carPath(car.slug!)}), ${car.year}, ${formatPrice(car.mileage)} km`);
  yield `\n\n${unlinked.length > 1 ? "Fichas" : "Ficha"} para ver más detalles:\n${links.join("\n")}`;
}
