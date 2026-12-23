/** Fallo de un proveedor de IA. El mensaje es nuestro y se puede registrar: nunca lleva su respuesta ni lo preguntado. */
export class AiUnavailableError extends Error {
  override name = "AiUnavailableError";
}
