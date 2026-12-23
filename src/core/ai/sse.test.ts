import { describe, expect, it, vi } from "vitest";
import { readSseData } from "./sse";

// T-24a · AC-21 (specs/001-lebauto.md): lectura del streaming de la IA.
const encoder = new TextEncoder();
const streamOf = (chunks: Uint8Array[]) =>
  new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(new Uint8Array(chunk));
      controller.close();
    },
  });
const read = (...chunks: string[]) => Array.fromAsync(readSseData(streamOf(chunks.map((c) => encoder.encode(c)))));

describe("readSseData (AC-21)", () => {
  it("separa los eventos acaben en \\n, \\r\\n o \\r", async () => {
    await expect(read("data: a\n\ndata: b\r\n\r\ndata: c\r\rdata:d\n\n")).resolves.toEqual(["a", "b", "c", "d"]);
  });

  it("ignora comentarios, otros campos y eventos sin datos", async () => {
    await expect(read(": OPENROUTER PROCESSING\n\nevent: x\nid: 1\n\ndata: a\n\n")).resolves.toEqual(["a"]);
  });

  it("une las líneas data del mismo evento y entrega el último aunque falte la línea en blanco", async () => {
    await expect(read("data: a\ndata: b\n\ndata: fin")).resolves.toEqual(["a\nb", "fin"]);
  });

  it("da lo mismo se corte por donde se corte, también a mitad de un carácter o de un \\r\\n", async () => {
    const bytes = encoder.encode(": hola\r\n\r\ndata: 31.900 € añil\r\n\r\ndata: [DONE]\r\n\r\n");
    for (let cut = 1; cut < bytes.length; cut++) {
      const events = await Array.fromAsync(readSseData(streamOf([bytes.slice(0, cut), bytes.slice(cut)])));
      expect(events, `corte en ${cut}`).toEqual(["31.900 € añil", "[DONE]"]);
    }
  });

  it("cierra la conexión si se deja de leer antes del final", async () => {
    const cancel = vi.fn();
    const body = new ReadableStream<Uint8Array<ArrayBuffer>>({
      pull: (controller) => controller.enqueue(new Uint8Array(encoder.encode("data: a\n\n"))),
      cancel,
    });
    for await (const data of readSseData(body)) {
      expect(data).toBe("a");
      break;
    }
    expect(cancel).toHaveBeenCalledOnce();
  });
});
