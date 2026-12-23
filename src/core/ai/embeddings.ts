import "server-only";
import { InferenceClient } from "@huggingface/inference";
import { z } from "zod";
import { requireServerEnv } from "@/core/env";
import { AiUnavailableError } from "./ai-error";

// 384 dimensiones: las de `documentos.embedding` y `match_documentos` (0001_schema.sql). Cambiar de modelo obliga a
// cambiar la columna y a reindexar.
const EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2";
const embeddingSchema = z.array(z.number()).length(384);

/** Vector de `text` para la búsqueda semántica. `signal` pone el tiempo límite y la cancelación. */
export async function getEmbedding(text: string, signal: AbortSignal): Promise<number[]> {
  const client = new InferenceClient(requireServerEnv("HUGGINGFACE_API_KEY"));
  let output: unknown;
  try {
    output = await client.featureExtraction(
      { model: EMBEDDING_MODEL, inputs: text, provider: "hf-inference" },
      {
        retry_on_error: false,
        // La biblioteca hace antes otra petición que no recibe `signal`: así se cancelan las dos.
        fetch: (url: RequestInfo | URL, init?: RequestInit) => fetch(url, { ...init, signal }),
      },
    );
  } catch {
    throw new AiUnavailableError(`Hugging Face: ${signal.aborted ? "tiempo agotado o cancelada" : "petición fallida"}`);
  }
  // Según el modelo, el vector llega suelto o dentro de una lista de uno.
  const vector = embeddingSchema.safeParse(Array.isArray(output) && Array.isArray(output[0]) ? output[0] : output);
  if (!vector.success) throw new AiUnavailableError("Hugging Face: vector con formato inesperado");
  return vector.data;
}
