import { describe, expect, it, vi } from "vitest";
import { escapeMarkup, parseChatMarkup, quoteUserData, type ChatInline } from "./chatbot.markup";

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

// Chatbot-2 · AC-19 y AC-38 (specs/001-lebauto.md): los mensajes de Lebi se leen con formato, no con sus marcas.
describe("parseChatMarkup (AC-19)", () => {
  it("negrita y cursiva, también una dentro de otra", () => {
    expect(line("**Km:** 80.000")).toEqual([strong("Km:"), " 80.000"]);
    expect(line('_"¿Hay garantía?"_ y *esto*')).toEqual([em('"¿Hay garantía?"'), " y ", em("esto")]);
    expect(line("**muy _bueno_**")).toEqual([strong("muy ", em("bueno"))]);
    expect(line("***todo***")).toEqual([strong(em("todo"))]);
    expect(line("*a **b***")).toEqual([em("a ", strong("b"))]);
  });

  it.each(["ana_maria_lopez@example.com", "4*3*2 y 2 * 3 * 4", "**sin cerrar", "2 ** 3 ** 4", "C:\\coches", "_", "<b>hola</b>"])(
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

  it("mientras un texto llega a trozos no enseña marcas a medias", () => {
    const source = "Tengo:\n- **BMW i4** _eléctrico_\n- Fin";
    for (let end = 1; end <= source.length; end++) {
      expect(JSON.stringify(parseChatMarkup(source.slice(0, end), true)), source.slice(0, end)).not.toMatch(/[*_]|"-/);
    }
    expect(line("un **BMW i", true)).toEqual(["un ", strong("BMW i")]);
    expect(parseChatMarkup(source, true)).toEqual(parseChatMarkup(source));
  });
});

describe("lo que escribe el usuario se cita tal cual (AC-38)", () => {
  const typed = ["**hola**", "_x_", "a_b_ c", '"_', "*", "\\", "\\*", "**", "- uno", "1. uno", "1.", "ana_maria_@example.com", "<img src=x>"];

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
