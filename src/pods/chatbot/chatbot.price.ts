import type { CatalogSearch } from "@/common/helpers/catalog-search";
import { stripAccents } from "./chatbot.text";

// Precios escritos en el chat (AC-38). Ante la duda no se filtra: por debajo de 1.000 no es el precio de un coche, y cuatro
// cifras sueltas suelen ser un año o un modelo («3008»).

export type PriceSearch = Pick<CatalogSearch, "minPrice" | "maxPrice">;

const MIN_PRICE = 1_000;
const MAX_PRICE = 10_000_000;

const NUMBER = String.raw`(\d{1,3}(?:\.\d{3})+|\d{1,3}(?:\s\d{3})+(?![\d.])|\d+)(?:,\d+)?\s*(mil\b|k\b)?\s*`;
const OTHER_UNIT = String.raw`(?:kms?|kilometros|cc|cm3|cv|caballos|kg|kilos|litros|rpm)\b`;
const AMOUNT = new RegExp(String.raw`(?<!\w)${NUMBER}(€|euros?\b|${OTHER_UNIT})?`, "g");
/** «50.000 y 100.000 km»: la unidad va detrás del segundo número, pero es de los dos. */
const OTHER_RANGE = new RegExp(String.raw`(?<!\w)${NUMBER}(?:y|a|hasta|-)\s*(?:los\s+)?${NUMBER}${OTHER_UNIT}`, "g");
const MIN_BEFORE = /\b(?:mas (?:caros? )?(?:de|que)|desde|a partir de|minimo(?: de)?|por encima de|superior(?:es)? a|entre)(?: l?os| unos)?\s*$/;
const MAX_BEFORE = /\b(?:menos de|hasta|maximo(?: de)?|presupuesto(?: de)?|por debajo de|inferior(?:es)? a)(?: l?os| unos)?\s*$/;
const MIN_AFTER = /^\s*(?:o mas|como minimo|(?:de )?minimo|en adelante)\b/;
const NOT_CAR_PRICE_BEFORE = /\b(?:cuotas?|entrada)(?: \w+){0,2}\s*$/;
const NOT_CAR_PRICE_AFTER = /^\s*(?:(?:\/|al|por|cada)\s*mes\b|mensual|de entrada\b)/;

/** Quita los tildes y reescribe las formas que se leerían al revés: «no más de» es «hasta», y en «10 y 20 mil», 10 son 10 mil. */
export function plainText(text: string): string {
  return stripAccents(text)
    .replace(/\b(?:no|sin)\s+(?:\w+\s+){0,3}?(?:mas de|pasar\w* de|pase de|super\w+)\b/g, "hasta")
    .replace(/\b(?:no menos de|(?:al|por lo) menos)\b/g, "desde")
    .replace(OTHER_RANGE, " ")
    .replace(
      /\b(?:entre|de|desde)\s+(\d{1,3})\s*(?:y|a|hasta)\s*(?=\d{1,3}\s*(?:mil|k)\b|\d{1,3}[.\s]\d{3}|\d{4})/g,
      "entre $1 mil y ",
    );
}

/** Precio mínimo y máximo de un texto de `plainText`, y el texto sin ellos. */
export function extractPrices(text: string): { prices: PriceSearch; rest: string } {
  const limits: { min: number[]; max: number[] } = { min: [], max: [] };
  const rest = text.replace(AMOUNT, (match: string, digits: string, thousands: string, unit = "", offset: number) => {
    const isEuros = unit === "€" || unit.startsWith("euro");
    const amount = Number(digits.replace(/\D/g, "")) * (thousands ? 1000 : 1);
    const before = text.slice(0, offset);
    const after = text.slice(offset + match.length);
    const isMin = MIN_BEFORE.test(before) || MIN_AFTER.test(after);
    const isLimit = isMin || MAX_BEFORE.test(before);
    const isYear = /^(?:19|20)\d\d$/.test(digits) && !/presupuesto\D*$/.test(before);
    const looksLikePrice = isEuros || thousands || digits.length > 4 || (isLimit && !isYear);

    if (unit && !isEuros) return match;
    if (!looksLikePrice || amount < MIN_PRICE || amount > MAX_PRICE) return match;
    if (NOT_CAR_PRICE_BEFORE.test(before) || NOT_CAR_PRICE_AFTER.test(after)) return match;
    limits[isMin ? "min" : "max"].push(amount);
    return " ";
  });
  return {
    rest,
    prices: {
      ...(limits.min.length > 0 && { minPrice: String(Math.min(...limits.min)) }),
      ...(limits.max.length > 0 && { maxPrice: String(Math.max(...limits.max)) }),
    },
  };
}

/** Presupuesto escrito en su propia pregunta; vacío si no hay ninguno («no lo sé»). «25» son 25.000 €. */
export function parseBudget(text: string): PriceSearch {
  const plain = plainText(text).trim();
  const onlyThousands = /^(?:(?:unos|hasta|maximo|menos|mas|desde|entre|de|y|a|\d{1,2})(?:\s+|$))+$/.test(plain);
  return extractPrices(`presupuesto ${onlyThousands ? plain.replace(/\d+/g, "$& mil") : plain}`).prices;
}
