import { describe, expect, it } from "vitest";
import type { StockCarRow } from "./api/chatbot.assistant.api-model";
import { findUnlinkedCars, linkStockCars } from "./chatbot.assistant.links";

// T-24b · AC-21 (specs/001-lebauto.md): los coches citados enlazan a su ficha, y nunca a la de otro.
const car = (slug: string, brand: string, model: string, variant: string | null = null, year = 2021) =>
  ({ slug, brand, model, variant, year, mileage: 61000 }) as StockCarRow;
const stock = [
  car("i4-a", "BMW", "i4", "eDrive40", 2022),
  car("i4-b", "BMW", "i4", "M50", 2023),
  car("c3", "Citroën", "C3"),
  car("c3-air", "Citroën", "C3 Aircross"),
  car("leon", "SEAT", "León"),
];
const found = (answer: string) => findUnlinkedCars(answer, stock).map(({ slug }) => slug);
async function run(answer: string, size = answer.length) {
  const chunks = answer.match(new RegExp(`[^]{1,${size}}`, "g")) ?? [];
  const sent = await Array.fromAsync(linkStockCars((async function* () { yield* chunks; })(), stock));
  return { sent, text: sent.join("") };
}

describe("findUnlinkedCars (AC-21)", () => {
  it.each([
    ["Tenemos un Seat Leon de 2021", ["leon"]],
    ["El BMW i4 M50 es el más potente", ["i4-b"]],
    ["El BMW i4 está en Bilbao", ["i4-a", "i4-b"]], // no se sabe cuál: los dos
    ["El Citroën C3 Aircross", ["c3-air"]],
    ["El Citroën C3 Aircross y el Citroën C3", ["c3", "c3-air"]],
    ["El [BMW i4 M50](/coches-segunda-mano/i4-b) es eléctrico. El BMW i4 tiene garantía", []],
    ["Tenemos BMW y Citroën, pero no un Audi A4 ni un BMW i40", []],
  ])("%s", (answer, slugs) => {
    expect(found(answer)).toEqual(slugs);
  });
});

describe("linkStockCars (AC-21)", () => {
  const answer = "Mira el [SEAT León](/coches-segunda-mano/leon), el [Audi A4](/coches-segunda-mano/inventado) [nuevo] o el [catálogo](/coches-segunda-mano).";

  it("quita el enlace a una ficha que no existe y deja los demás, llegue como llegue el texto", async () => {
    for (let size = 1; size <= answer.length; size++) {
      const { text } = await run(answer, size);
      expect(text, `trozos de ${size}`).toBe(answer.replace("[Audi A4](/coches-segunda-mano/inventado)", "Audi A4"));
    }
  });

  it("no retiene el texto que no es un enlace", async () => {
    expect((await run("Hola, ¿qué tal?", 4)).sent).toHaveLength(4);
  });

  it("si acaba en un enlace a medias, no se pierde lo retenido", async () => {
    expect((await run("Mira el [catálogo](/coches-seg", 3)).text).toBe("Mira el [catálogo](/coches-seg");
  });

  it("no sugiere más de cinco fichas", () => {
    const same = Array.from({ length: 7 }, (_, i) => car(`i4-${i}`, "BMW", "i4"));
    expect(findUnlinkedCars("Hay varios BMW i4", same).map(({ slug }) => slug)).toEqual(["i4-0", "i4-1", "i4-2", "i4-3", "i4-4"]);
  });

  it("al final añade la ficha de los que nombra sin enlazar, con lo que los distingue", async () => {
    expect((await run("El BMW i4 es eléctrico.", 5)).text).toBe(
      "El BMW i4 es eléctrico.\n\nFichas para ver más detalles:\n- [BMW i4 eDrive40](/coches-segunda-mano/i4-a), 2022, 61.000 km\n- [BMW i4 M50](/coches-segunda-mano/i4-b), 2023, 61.000 km",
    );
  });

  it("si la respuesta se corta, el error sigue su camino sin añadir nada", async () => {
    const seen: string[] = [];
    const broken = (async function* () { yield "Un SEAT León"; throw new Error("cortada"); })();
    await expect((async () => { for await (const text of linkStockCars(broken, stock)) seen.push(text); })()).rejects.toThrow("cortada");
    expect(seen).toEqual(["Un SEAT León"]);
  });
});
