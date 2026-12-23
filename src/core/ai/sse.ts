import "server-only";

/**
 * Contenido `data:` de cada evento de un stream SSE. Los trozos de la red no respetan líneas ni caracteres: se acumula
 * hasta tener líneas enteras. Los comentarios (`: OPENROUTER PROCESSING`) y los demás campos se ignoran.
 */
export async function* readSseData(body: ReadableStream<BufferSource>): AsyncGenerator<string, void, undefined> {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let data: string[] = [];
  try {
    for (let done = false; !done; ) {
      const chunk = await reader.read();
      done = chunk.done;
      // Al acabar se cierra el último evento aunque le falte la línea en blanco.
      buffer += chunk.value ?? "\n\n";
      // Un `\r` al final puede ser la mitad de un `\r\n`: espera al siguiente trozo.
      const lines = buffer.split(/\r\n|\n|\r(?!$)/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
        else if (line === "" && data.length > 0) {
          yield data.join("\n");
          data = [];
        }
      }
    }
  } finally {
    // Si quien lee para antes, se corta también la conexión. Si ya estaba rota no hay nada que cortar.
    await reader.cancel().catch(() => {});
  }
}
