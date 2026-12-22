import type { NextConfig } from 'next';

// Host de Storage del proyecto de Supabase (las fotos del bucket car-images), sacado de la URL del proyecto.
const supabaseHostname = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  reactCompiler: true,
  cacheComponents: true,
  // Opción estable (no experimental) desde 16.3 y la predeterminada en la próxima versión mayor
  // (docs/…/next-config-js/partialPrefetching.md). Cada ruta se precarga una vez (su App Shell) y no una vez por
  // enlace: menos peticiones desde la portada y el catálogo, que enlazan muchas fichas. No hay `<Link prefetch>`
  // que migrar, y las páginas estáticas se precargan enteras igual que antes.
  partialPrefetching: true,
  typedRoutes: true,
  images: {
    remotePatterns: [
      ...(supabaseHostname
        ? [{ protocol: 'https' as const, hostname: supabaseHostname, pathname: '/storage/v1/object/public/**' }]
        : []),
      // Fotos de los testimonios de la portada (solo los retratos, sin query string).
      { protocol: 'https', hostname: 'randomuser.me', pathname: '/api/portraits/**', search: '' },
    ],
  },
};

export default nextConfig;
