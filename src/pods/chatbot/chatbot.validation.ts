// Validaciones de los campos del chat: devuelven el aviso o `null` si el valor vale. Sin ellas, un dato vacío llegaría al
// final del flujo y la solicitud se rechazaría (AC-38).
type Validation = (input: string) => string | null;

export const required =
  (message: string): Validation =>
  (input) => (input.trim() ? null : message);

export const optional =
  (validation: Validation): Validation =>
  (input) => (input.trim() ? validation(input) : null);

export const validName = required("Escribe tu nombre.");

export const validEmail: Validation = (input) =>
  /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@.,;<>"]{2,}$/.test(input.trim()) ? null : "Escribe un email válido, por ejemplo nombre@dominio.es.";

/** Admite espacios, puntos, guiones y paréntesis; cuentan solo los dígitos. */
export const validPhone: Validation = (input) =>
  /^\s*\(?\+?[\d\s().-]+$/.test(input) && /^\d{9,15}$/.test(input.replace(/\D/g, "")) ? null : "El teléfono debe tener al menos 9 dígitos.";
