import { describe, expect, it, vi } from "vitest";
import { escapeMarkup, parseChatMarkup, quoteUserData, type ChatBlock, type ChatInline } from "./chatbot.markup";

// Los flujos importan las Server Actions que envían emails: aquí no se cargan.
vi.mock("./api/chatbot.actions", () => ({}));
vi.mock("./api/chatbot.catalog.actions", () => ({}));
const { chatFlow } = await import("./chatbot.flow");

const strong = (...children: ChatInline[]) => ({ tag: "strong" as const, children });
const em = (...children: ChatInline[]) => ({ tag: "em" as const, children });
/** Contenido de un texto de una sola línea. */
const line = (source: string, partial = false) => {
  const [block, ...rest] = parseChatMarkup(source, partial);
  expect(rest).toEqual([]);
  return block?.type === "text" ? block.lines[0] : block;
};

/** Lo que se lee, una línea por renglón. */
const visible = (blocks: ChatBlock[]) => {
  const read = (nodes: ChatInline[]): string => nodes.map((node) => (typeof node === "string" ? node : read(node.children))).join("");
  return blocks.flatMap((block) => (block.type === "list" ? block.items : block.lines)).map(read).join("\n");
};

// Chatbot-2 · AC-19 y AC-38 (specs/001-lebauto.md): los mensajes de Lebi se leen con formato, no con sus marcas.
describe("parseChatMarkup (AC-19)", () => {
  it("negrita y cursiva, también una dentro de otra", () => {
    expect(line("**Km:** 80.000")).toEqual([strong("Km:"), " 80.000"]);
    expect(line('_"¿Hay garantía?"_ y *esto*')).toEqual([em('"¿Hay garantía?"'), " y ", em("esto")]);
    expect(line("**muy _bueno_**")).toEqual([strong("muy ", em("bueno"))]);
    expect(line("***todo***")).toEqual([strong(em("todo"))]);
    expect(line("*a **b***")).toEqual([em("a ", strong("b"))]);
  });

  it.each(["ana_maria_lopez@example.com", "4*3*2 y 2 * 3 * 4", "**sin cerrar", "2 ** 3 ** 4", "C:\\coches", "_", "<b>hola</b>",
    "https://example.com/_uno_/dos_tres_ ya", "www.example.com/_a_", "[sin destino]", "[a] (b)", "a_ b_ c", "suelto *", "**", "_ _"])(
    "deja igual «%s»",
    (text) => expect(line(text)).toEqual([text]),
  );

  it("conserva los saltos de línea y no deja líneas vacías en los extremos", () => {
    expect(parseChatMarkup("\nUno\n\nDos\n")).toEqual([{ type: "text", lines: [["Uno"], [], ["Dos"]] }]);
    expect(parseChatMarkup("")).toEqual([]);
  });

  it("listas con guiones, asteriscos o números, aunque haya líneas vacías entre sus elementos", () => {
    expect(parseChatMarkup("Mira:\n\n- **Uno**\n\n* Dos\n\nFin")).toEqual([
      { type: "text", lines: [["Mira:"]] },
      { type: "list", items: [[strong("Uno")], ["Dos"]] },
      { type: "text", lines: [["Fin"]] },
    ]);
    expect(parseChatMarkup("3. Tres\n4. Cuatro")).toEqual([{ type: "list", start: 3, items: [["Tres"], ["Cuatro"]] }]);
    expect(parseChatMarkup("-5 grados")).toEqual([{ type: "text", lines: [["-5 grados"]] }]);
  });

  it("una lista con guiones y otra con números son dos, y un texto entre medias las separa", () => {
    expect(parseChatMarkup("- a\n1. b\n2. c\n* d\ntexto\n- e").map((block) => (block.type === "list" ? [block.start, block.items] : block.lines))).toEqual([
      [undefined, [["a"]]], [1, [["b"], ["c"]]], [undefined, [["d"]]], [["texto"]], [undefined, [["e"]]],
    ]);
  });

  it("un asterisco o un guion bajo escapado, pegado o sin espacio no abre ni cierra", () => {
    expect(line("_a b_c_")).toEqual([em("a b_c")]);
    expect(line("_a_, *b*.")).toEqual([em("a"), ", ", em("b"), "."]);
    expect(line("**a\\*** b")).toEqual([strong("a*"), " b"]);
    expect(line("**https://example.com/a_b_** ya")).toEqual([strong("https://example.com/a_b_"), " ya"]);
  });

  it("un texto enorme sale sin formato, rápido y sin desbordar la pila", () => {
    for (const unit of ["**a ", "_a ", "*a ", "[a", "**a _b "]) {
      const huge = unit.repeat(48_000 / unit.length);
      const start = performance.now();
      expect(parseChatMarkup(huge)).toHaveLength(1);
      parseChatMarkup(huge, true);
      parseChatMarkup(huge.slice(0, 6_000), true);
      expect(performance.now() - start, unit).toBeLessThan(500);
    }
  });

  it("mientras un texto llega a trozos no enseña marcas a medias", () => {
    const source = "Tengo:\n- **BMW i4** _eléctrico_\n- [SEAT _León_](/coches-segunda-mano/leon-1)\n- Fin";
    for (let end = 1; end <= source.length; end++) {
      expect(visible(parseChatMarkup(source.slice(0, end), true)), source.slice(0, end)).not.toMatch(/[*_[\]()/]|^-/m);
    }
    expect(line("un **BMW i", true)).toEqual(["un ", strong("BMW i")]);
    expect(parseChatMarkup(source, true)).toEqual(parseChatMarkup(source));
  });
});

describe("enlaces (AC-21)", () => {
  it.each([
    "/coches-segunda-mano", "/coches-segunda-mano/bmw-i4-con-18200km-2023-2129ebb6", "/cargadores", "/renting", "/contacto", "/gestion-de-venta",
  ])("enlaza %s", (href) => {
    expect(line(`Mira [el **BMW**](${href}).`)).toEqual(["Mira ", { tag: "a", href, children: ["el ", strong("BMW")] }, "."]);
  });

  it.each([
    "https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert", "/dashboard", "/sign-in", "/api/chat", "/coches-segunda-mano/../dashboard",
    "/coches-segunda-mano/a/b", "/contacto?x=1",
    ...["%2e%2e", "%2E%2E", "%2e", "..", "%2e%2e%2fdashboard", "a%2fb"].flatMap((end) => [`/coches-segunda-mano/${end}`, `/cargadores/${end}`]), "/cargadores/inventado", "/contactos", "contacto", "",
  ])("deja en texto «%s»", (href) => {
    expect(JSON.stringify(parseChatMarkup(`[aquí](${href})`))).toBe('[{"type":"text","lines":[["aquí"]]}]');
  });

  it("dentro de negrita o de una lista también, y a medio llegar se ve solo su texto", () => {
    const link = { tag: "a", href: "/contacto", children: ["contacto"] };
    expect(line("**[contacto](/contacto)**")).toEqual([strong(link as ChatInline)]);
    expect(parseChatMarkup("- [contacto](/contacto): ya")).toEqual([{ type: "list", items: [[link, ": ya"]] }]);
    for (const partial of ["ver [contac", "ver [contacto]", "ver [contacto](", "ver [contacto](/cont"]) {
      expect(line(partial, true)?.toString()).toMatch(/^ver ,contact?o?$/);
    }
  });
});

describe("lo que escribe el usuario se cita tal cual (AC-38)", () => {
  const typed = ["**hola**", "_x_", "a_b_ c", '"_', "*", "\\", "\\*", "**", "- uno", "1. uno", "1.", "ana_maria_@example.com", "<img src=x>", "[x](/contacto)", "https://example.com/_a_"];

  it.each(typed)("«%s», solo o dentro de una marca", (text) => {
    expect(line(escapeMarkup(text))).toEqual([text]);
    expect(line(`_"${escapeMarkup(text)}"_`)).toEqual([em(`"${text}"`)]);
    expect(line(`**${escapeMarkup(text)}** ya`)).toEqual([strong(text), " ya"]);
  });

  it("en el resumen de la tasación y en la consulta de soporte", () => {
    const message = (id: string, data: object) => {
      const text = chatFlow[id].message;
      return parseChatMarkup(typeof text === "function" ? text(quoteUserData(data)) : text);
    };
    const summary = message("sellCar_confirmAndSend", {
      brand: "**BMW**", model: "i_4_", year: "2020", kilometers: "80000", fuel: "Diésel", email: "a_b_@example.com", phone: "600000000", comments: "- *nuevo*",
    });
    expect(summary[1]).toEqual({
      type: "list",
      items: [
        [strong("Coche:"), " **BMW** i_4_ (2020)"],
        [strong("Km:"), " 80.000"],
        [strong("Combustible:"), " Diésel"],
        [strong("Contacto:"), " a_b_@example.com / 600000000"],
        [strong("Comentarios:"), " - *nuevo*"],
      ],
    });
    const question = message("support_confirmEmailQuestion", { userQuestion: "¿_Qué_ **vale**?" });
    expect(question[0]).toMatchObject({ lines: [expect.anything(), [], [em('"¿_Qué_ **vale**?"')], [], expect.anything()] });
  });

  it("no toca las respuestas del chat ni los datos que no son texto", () => {
    const data = { faqAnswer: "**Sí**", formSubmitted: false, catalogSearch: { brand: "a_b" }, name: "a*b", email: undefined };
    expect(quoteUserData(data)).toEqual({ ...data, name: "a\\*b" });
  });
});
