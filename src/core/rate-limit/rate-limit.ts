import "server-only";

// Límite de peticiones por clave en ventana fija. La cuenta vive en la memoria del proceso: en Vercel cada instancia
// lleva la suya y se pierde al reciclarse, así que el límite real es «por instancia». Frena un abuso simple, no uno
// repartido. Es asíncrona para que T-25 la cambie por una cuenta persistente sin tocar a quien la llama.

export interface RateLimit {
  max: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  /** Segundos hasta que se admita otra petición. */
  retryAfterSeconds: number;
}

const MAX_KEYS = 5_000;
const counters = new Map<string, { count: number; resetAt: number }>();

/** Deja sitio para una clave nueva: fuera las caducadas y, si no basta, la más antigua. */
function makeRoom(now: number) {
  if (counters.size < MAX_KEYS) return;
  for (const [key, { resetAt }] of counters) if (resetAt <= now) counters.delete(key);
  const [oldest] = counters.keys();
  if (counters.size >= MAX_KEYS) counters.delete(oldest);
}

export async function checkRateLimit(key: string, { max, windowMs }: RateLimit): Promise<RateLimitResult> {
  const now = Date.now();
  let counter = counters.get(key);
  if (!counter || counter.resetAt <= now) {
    counters.delete(key);
    makeRoom(now);
    counter = { count: 0, resetAt: now + windowMs };
    counters.set(key, counter);
  }
  counter.count += 1;
  return { allowed: counter.count <= max, retryAfterSeconds: Math.ceil((counter.resetAt - now) / 1000) };
}
