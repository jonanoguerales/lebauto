import "server-only";

/**
 * IP de quien llama. Vercel escribe estas cabeceras y descarta las que mande el cliente; con otro proxy delante hay que
 * comprobar que también lo hace, o se podrían falsear.
 */
export function getClientIp(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "desconocida";
}

/** `true` si la petición sale de nuestra propia web: el navegador siempre manda `Origin` en un POST. */
export function isSameOrigin(headers: Headers): boolean {
  const origin = headers.get("origin");
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === host;
}
