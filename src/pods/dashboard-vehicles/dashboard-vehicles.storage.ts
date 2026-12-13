// Imágenes de coches: bucket público `car-images` (0003_storage.sql), carpeta `cars/<id del coche>/`. Lógica pura
// para la subida firmada, el guardado y el borrado. Dos formatos de nombre:
// - el de la subida firmada (T-15c2a): `<uuid>.<ext>`, con la extensión sacada del tipo;
// - el del antiguo uploadImage: aleatorio en base 36 y la extensión del fichero.
export const CAR_IMAGE_BUCKET = "car-images";
const PUBLIC_PREFIX = `/storage/v1/object/public/${CAR_IMAGE_BUCKET}/`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const UPLOAD_FILE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|avif)$/;
const LEGACY_FILE = /^[a-z0-9]{1,13}\.(?:jpg|jpeg|png|webp|avif)$/;

// Los mismos tipos y tamaño que `allowed_mime_types` y `file_size_limit` del bucket (Storage los vuelve a imponer).
export const CAR_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export type CarImageType = (typeof CAR_IMAGE_TYPES)[number];
export const CAR_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

/** Ruta de una imagen nueva: `cars/<carId>/<fileId>.<ext>`. Nada de lo que escribe el usuario llega a la ruta. */
export function buildCarImagePath(carId: string, contentType: CarImageType, fileId: string): string {
  const extension = contentType === "image/jpeg" ? "jpg" : contentType.slice("image/".length);
  return `cars/${carId.toLowerCase()}/${fileId.toLowerCase()}.${extension}`;
}

// Ruta y nombre si la URL es de nuestro Storage, sin query, hash ni credenciales, y está en `cars/<carId>/` sin
// subcarpetas. El nombre se comprueba después contra el formato exacto. Nunca lanza.
function ownImage(url: string, supabaseUrl: string, carId: string): { path: string; file: string } | null {
  const id = carId.toLowerCase();
  if (!UUID.test(id) || !URL.canParse(url) || !URL.canParse(supabaseUrl)) return null;
  // Solo la forma canónica (la que devuelve getPublicUrl): sin `%2e%2e`, `./`, `\`, mayúsculas en el host ni
  // puerto explícito. Si no, el mismo fichero podría guardarse con dos URL y borrarse mientras otra lo usa.
  if (new URL(url).href !== url) return null;
  const { origin, pathname, search, hash, username, password } = new URL(url);
  if (origin !== new URL(supabaseUrl).origin || search || hash || username || password) return null;
  const folder = `${PUBLIC_PREFIX}cars/${id}/`;
  if (!pathname.startsWith(folder)) return null;
  return { path: pathname.slice(PUBLIC_PREFIX.length), file: pathname.slice(folder.length) };
}

/**
 * Ruta en el bucket de una imagen del coche `carId` con uno de los dos formatos; si no, null (externa, de otro
 * coche, con `%`, `..`, subcarpeta o extensión rara), y esa imagen no se borra nunca.
 */
export function carImagePath(url: string, supabaseUrl: string, carId: string): string | null {
  const image = ownImage(url, supabaseUrl, carId);
  return image && (UPLOAD_FILE.test(image.file) || LEGACY_FILE.test(image.file)) ? image.path : null;
}

/** Imagen nueva que puede añadirse al coche: solo una subida firmada a su carpeta (D-12), nunca de otro coche. */
export function isUploadForCar(url: string, supabaseUrl: string, carId: string): boolean {
  const image = ownImage(url, supabaseUrl, carId);
  return image !== null && UPLOAD_FILE.test(image.file);
}
