// Imágenes de coches: bucket público `car-images` (0003_storage.sql), carpeta `cars/<id del coche>/`, la que usa
// el antiguo uploadImage (nombre aleatorio en base 36 y la extensión del fichero). Lógica pura para el borrado.
export const CAR_IMAGE_BUCKET = "car-images";
const PUBLIC_PREFIX = `/storage/v1/object/public/${CAR_IMAGE_BUCKET}/`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const FILE_NAME = /^[a-z0-9]{1,13}\.(?:jpg|jpeg|png|webp|avif)$/;

/**
 * Ruta en el bucket de una imagen del coche `carId` (`cars/<carId>/<nombre>.<ext>`) si la URL es de nuestro Storage
 * y tiene exactamente ese formato; si no, null (externa, de otro coche, con `%`, `..`, query o extensión rara), y
 * esa imagen no se borra. Nunca lanza.
 */
export function carImagePath(url: string, supabaseUrl: string, carId: string): string | null {
  if (!UUID.test(carId) || !URL.canParse(url) || !URL.canParse(supabaseUrl)) return null;
  const { origin, pathname, search, hash, username, password } = new URL(url);
  if (origin !== new URL(supabaseUrl).origin || search || hash || username || password) return null;
  if (!pathname.startsWith(PUBLIC_PREFIX)) return null;
  const path = pathname.slice(PUBLIC_PREFIX.length);
  const folder = `cars/${carId}/`;
  return path.startsWith(folder) && FILE_NAME.test(path.slice(folder.length)) ? path : null;
}
