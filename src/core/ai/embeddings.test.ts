import { beforeEach, expect, it, vi } from "vitest";

// T-24a · AC-21 (specs/001-lebauto.md): embeddings de Hugging Face, sin salir a la red.
const featureExtraction = vi.hoisted(() => vi.fn());
vi.mock("@/core/env", () => ({ requireServerEnv: () => "clave-de-prueba" }));
vi.mock("@huggingface/inference", () => ({
  InferenceClient: class {
    featureExtraction = featureExtraction;
  },
}));
const { getEmbedding } = await import("./embeddings");

const vector = Array.from({ length: 384 }, (_, i) => i / 384);
const { signal } = new AbortController();
beforeEach(() => {
  featureExtraction.mockReset();
});

it("AC-21: admite el vector suelto o dentro de una lista", async () => {
  featureExtraction.mockResolvedValueOnce(vector).mockResolvedValueOnce([vector]);
  await expect(getEmbedding("hola", signal)).resolves.toEqual(vector);
  await expect(getEmbedding("hola", signal)).resolves.toEqual(vector);
});

it("AC-21: rechaza un vector de otro tamaño, que la base no admitiría", async () => {
  featureExtraction.mockResolvedValue([1, 2, 3]);
  await expect(getEmbedding("hola", signal)).rejects.toThrow("formato inesperado");
});

it("AC-21: el error del proveedor no sale en el nuestro", async () => {
  featureExtraction.mockRejectedValue(new Error("token interno"));
  await expect(getEmbedding("hola", signal)).rejects.toMatchObject({
    name: "AiUnavailableError",
    message: "Hugging Face: petición fallida",
  });
});
