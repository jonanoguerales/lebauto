interface CarLocationMapProps {
  addressQuery?: string; 
  latitude?: number;
  longitude?: number;
  title?: string;
}

export default function CarLocationMap({
  addressQuery,
  latitude,
  longitude,
  title = "Ubicación del vehículo"
}: CarLocationMapProps) {
  const query = latitude !== undefined && longitude !== undefined ? `loc:${latitude},${longitude}` : addressQuery;
  // Sin coordenadas ni dirección no hay nada que situar: antes se enseñaba un mapa de otro sitio.
  if (!query) return null;

  return (
    <div className="w-full h-[300px] md:only:col-span-2 rounded-lg overflow-hidden border shadow-md">
      <iframe
        title={title}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&hl=es&z=15&output=embed`}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      ></iframe>
    </div>
  );
}
