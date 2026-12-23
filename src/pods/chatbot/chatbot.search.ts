import { CATALOG_VALUES, type CatalogSearch } from "@/common/helpers/catalog-search";
import { formatEuros } from "@/common/helpers/format-price";
import { extractPrices, plainText } from "./chatbot.price";
import { normalizeText, wholeWords } from "./chatbot.text";

// Convierte lo que se escribe en el chat en filtros del catálogo (AC-38). Los valores son los de la base de datos: los
// fijos salen de CATALOG_VALUES y las marcas y modelos, del stock.

export interface StockModel {
  brand: string;
  model: string;
}

type ValueKey = keyof typeof CATALOG_VALUES;

// Palabras de cada valor, sin tildes.
const WORDS: { [K in ValueKey]: [value: (typeof CATALOG_VALUES)[K][number], pattern: string][] } = {
  fuel: [
    ["Híbrido enchufable", "hibrid[oa]s? enchufables?|enchufables?"],
    ["Híbrido", "hibrid[oa]s?(?! enchufable)"],
    ["Eléctrico", "electric[oa]s?"],
    ["Diésel", "diesel|gasoil"],
    ["Gasolina", "gasolina"],
    ["Gas licuado (GLP)", "glp"],
    ["Gas natural (GNC)", "gnc"],
  ],
  bodyType: [
    ["SUV", "suvs?|todoterrenos?"],
    ["Berlina", "berlinas?"],
    ["Compacto", "compact[oa]s?"],
    ["Cabrio", "cabrios?|descapotables?"],
    ["Coupe", "coupes?|cupes?"],
    ["Familiar", "familiar(?:es)?"],
    ["Monovolumen", "monovolumen(?:es)?"],
    ["Pickup", "pick ?ups?"],
  ],
  color: [
    ["Amarillo", "amarill[oa]s?"],
    ["Azul", "azul(?:es)?"],
    ["Beige", "beige"],
    ["Blanco", "blanc[oa]s?"],
    ["Granate", "granates?"],
    ["Gris / Plata", "gris(?:es)?|platead[oa]s?|plata"],
    ["Marrón", "marron(?:es)?"],
    ["Naranja", "naranjas?"],
    ["Negro", "negr[oa]s?"],
    ["Rojo", "roj[oa]s?"],
    ["Rosa", "rosas?"],
    ["Verde", "verdes?"],
    ["Violeta / Lila", "violetas?|lilas?|morad[oa]s?"],
  ],
  transmission: [
    ["Manual", "manual(?:es)?"],
    // Las tres son automáticas para quien busca coche.
    ["Automático", "automatic[oa]s?"],
    ["CVT", "automatic[oa]s?|cvt"],
    ["DSG / Doble embrague", "automatic[oa]s?|dsg|doble embrague"],
  ],
};

// Marcas que se reconocen aunque ahora no haya ninguna en venta: el catálogo dirá que no hay, en vez de enseñar otras.
const KNOWN_BRANDS = [
  "Audi", "BMW", "Citroën", "Cupra", "Dacia", "Fiat", "Ford", "Honda", "Hyundai", "Jaguar", "Kia", "Land Rover", "Lexus",
  "Mazda", "Mercedes Benz", "Mini", "Nissan", "Opel", "Peugeot", "Porsche", "Renault", "Seat", "Skoda", "Tesla", "Toyota",
  "Volkswagen", "Volvo",
];

const NEGATION = /\b(?:no|sin|nada|ningun[oa]?|nunca|tampoco|excepto|salvo|evitar|menos(?! de))\b/;

/**
 * Trozos del texto que dicen lo que se quiere. Lo negado se descarta, y también las palabras que siguen tras una coma («no
 * quiero diésel, gasolina…»): no se sabe si siguen negadas. Ante la duda, no filtrar.
 */
function wantedText(text: string): { words: string; prices: string } {
  const words: string[] = [];
  const prices: string[] = [];
  const sentences = text.replace(/\bno (?:lo )?se\s*,/g, "").split(/[;!?\n]|\.(?!\d)|\b(?:pero|sino|mejor)\b/);
  for (const sentence of sentences) {
    let negated = false;
    for (const clause of sentence.split(/,(?!\d)/)) {
      const start = clause.search(NEGATION);
      const discard = /\bni\b|\bno\s*$/.test(clause);
      const wanted = discard ? "" : start < 0 ? clause : clause.slice(0, start);
      prices.push(wanted);
      if (!negated) words.push(wanted);
      negated ||= discard || start >= 0;
    }
  }
  return { words: words.join(" , "), prices: prices.join(" , ") };
}

/** «Model 3» entero, o su comienzo si basta para reconocerlo: «A7», «e-tron», «Golf». */
function modelPattern(model: string): string {
  const words = normalizeText(model).split(" ");
  const starts = [words.join(" ")];
  if (words.length > 2) starts.push(words.slice(0, 2).join(" "));
  if (words[0] !== "model" && /^(?=.*[a-z]).{4,}$|[a-z]\d/.test(words[0])) starts.push(words[0]);
  return starts.filter((start) => start.length > 1).join("|");
}

/** Marca, modelo y características que nombra un texto de `plainText`. */
function readFilters(text: string, stock: StockModel[]): CatalogSearch {
  const search: CatalogSearch = {};
  const words = normalizeText(extractPrices(text).rest).replace(/\bvw\b/g, "volkswagen").replace(/\bmercedes(?! benz)\b/g, "mercedes benz");

  const stockBrands = new Map(stock.map(({ brand }) => [normalizeText(brand), brand]));
  const brands = new Map([...KNOWN_BRANDS.map((brand) => [normalizeText(brand), brand] as const), ...stockBrands]);
  const foundBrands = [...brands].filter(([name]) => name && wholeWords(name).test(words)).map(([, brand]) => brand);
  const found = stock.filter(({ model }) => {
    const pattern = modelPattern(model);
    return pattern !== "" && wholeWords(pattern).test(words);
  });
  // El catálogo suma marca y modelo («o»): con el modelo elegido, su marca sobra.
  const otherBrands = foundBrands.filter((brand) => !found.some((car) => car.brand === brand));
  if (otherBrands.length > 0) search.brand = otherBrands.join(",");
  if (found.length > 0) search.model = [...new Set(found.map((car) => car.model))].join(",");

  for (const key of Object.keys(WORDS) as ValueKey[]) {
    const values = WORDS[key].filter(([, pattern]) => wholeWords(pattern).test(words)).map(([value]) => value as string);
    if (values.length > 0) search[key] = values.join(",");
  }
  return search;
}

/** Filtros reconocidos en lo escrito; vacío si no se reconoce nada. */
export function parseCatalogSearch(text: string, stock: StockModel[] = []): CatalogSearch {
  const wanted = wantedText(plainText(text));
  return { ...extractPrices(wanted.prices).prices, ...readFilters(wanted.words, stock) };
}

/** Si el texto habla de algún coche: marca, modelo, característica o precio, aunque sea para descartarlos. */
export function mentionsCar(text: string, stock: StockModel[] = []): boolean {
  const plain = plainText(text);
  return Object.keys({ ...extractPrices(plain).prices, ...readFilters(plain, stock) }).length > 0;
}

/** Añade filtros a una búsqueda. Una marca o un modelo nuevos sustituyen a los dos anteriores; un precio nuevo, también. */
export function refineCatalogSearch(previous: CatalogSearch, next: CatalogSearch): CatalogSearch {
  const base = { ...previous };
  if (next.brand || next.model) base.brand = base.model = undefined;
  if (next.minPrice || next.maxPrice) base.minPrice = base.maxPrice = undefined;
  return { ...base, ...next };
}

const LABELS: Record<string, string> = { Coupe: "Coupé", Pickup: "Pick-up" };

/** Filtros aplicados en palabras («Berlina, Eléctrico, hasta 30.000 €»), para que se vea si se ha entendido la búsqueda. */
export function describeCatalogSearch(search: CatalogSearch = {}): string {
  const { brand, model, bodyType, fuel, color, transmission, minPrice, maxPrice } = search;
  const isAnyAutomatic = transmission?.startsWith("Automático,");
  return [
    ...[brand, model, bodyType, fuel, color, isAnyAutomatic ? "Automático" : transmission].map((values) =>
      values?.split(",").map((value) => LABELS[value] ?? value).join(" o "),
    ),
    minPrice && `desde ${formatEuros(Number(minPrice))}`,
    maxPrice && `hasta ${formatEuros(Number(maxPrice))}`,
  ]
    .filter(Boolean)
    .join(", ");
}
