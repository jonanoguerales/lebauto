// Imágenes de cargadores: bucket público `car-images` (0003_storage.sql), carpeta `chargers/<id>/`, la misma
// convención que el antiguo uploadImage. Lógica pura: la usan las Server Actions y la subida del cliente.
export const CHARGER_IMAGE_BUCKET = "car-images";
const FOLDER = "chargers";
const PUBLIC_PREFIX = `/storage/v1/object/public/${CHARGER_IMAGE_BUCKET}/`;

// Los mismos tipos y tamaño que `allowed_mime_types` y `file_size_limit` del bucket: Storage los vuelve a
// imponer en la subida firmada, así que un límite mayor solo fallaría más tarde. 5 MB cubre de sobra una foto de
// producto (se muestra a 48 px en la tabla y a unos 600 px en la ficha; next/image la optimiza).
export const CHARGER_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export type ChargerImageType = (typeof CHARGER_IMAGE_TYPES)[number];
export const CHARGER_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/**
 * Ruta de una imagen nueva: `chargers/<carpeta>/<fileId>.<ext>`. La extensión sale del tipo ya validado, no del
 * nombre del fichero, así que nada que escriba el usuario llega a la ruta.
 */
export function buildChargerImagePath(folder: string, contentType: ChargerImageType, fileId: string): string {
  const extension = contentType === "image/jpeg" ? "jpg" : contentType.slice("image/".length);
  return `${FOLDER}/${folder}/${fileId}.${extension}`;
}

// Solo el formato exacto que genera buildChargerImagePath: carpeta (uuid del cargador o `temp-<marca de tiempo>`)
// y fichero `<uuid>.<ext>`. Sin `%`, `..` ni nada que haya que decodificar.
const OWN_IMAGE_PATH = /^chargers\/([0-9a-f-]{36}|temp-\d+)\/[0-9a-f-]{36}\.(?:jpg|png|webp|avif)$/;

/** Ruta y carpeta en el bucket si la URL es una imagen de `chargers/` de nuestro Storage; si no, null. Nunca lanza. */
export function parseChargerImageUrl(
  url: string | null | undefined,
  supabaseUrl: string,
): { path: string; folder: string } | null {
  if (!url || !URL.canParse(url) || !URL.canParse(supabaseUrl)) return null;
  // Solo la forma canónica (la que devuelve getPublicUrl): sin `%2e%2e`, `./`, `\`, mayúsculas en el host ni puerto.
  if (new URL(url).href !== url) return null;
  const { origin, pathname, search, hash, username, password } = new URL(url);
  if (origin !== new URL(supabaseUrl).origin || search || hash || username || password) return null;
  if (!pathname.startsWith(PUBLIC_PREFIX)) return null;
  const path = pathname.slice(PUBLIC_PREFIX.length);
  const match = OWN_IMAGE_PATH.exec(path);
  return match ? { path, folder: match[1] } : null;
}

/** Ruta dentro del bucket de una imagen nuestra de `chargers/`, o null (externa, `/public`, `blob:`, mal formada). */
export function chargerImagePath(url: string | null | undefined, supabaseUrl: string): string | null {
  return parseChargerImageUrl(url, supabaseUrl)?.path ?? null;
}

/**
 * Imagen que puede guardar un cargador (D-12): uno nuevo, solo una subida a `chargers/temp-*`; uno existente, solo
 * una de su carpeta `chargers/<id>/`. Así un cargador no puede apuntar a la imagen de otro (ni borrarla después).
 */
export function isUploadForCharger(url: string, supabaseUrl: string, chargerId: string | null): boolean {
  const folder = parseChargerImageUrl(url, supabaseUrl)?.folder;
  if (!folder) return false;
  return chargerId === null ? folder.startsWith("temp-") : folder === chargerId;
}

/**
 * Imagen guardada que deja de usarse al guardar (reemplazada o quitada) y hay que borrar de Storage. Es la lógica
 * del antiguo isStoredImage, ahora en el servidor: solo imágenes nuestras, nunca un `blob:` ni la que se conserva.
 */
export function replacedChargerImagePath(
  previousUrl: string | null | undefined,
  nextUrl: string | null | undefined,
  supabaseUrl: string,
): string | null {
  return previousUrl && previousUrl !== nextUrl ? chargerImagePath(previousUrl, supabaseUrl) : null;
}
