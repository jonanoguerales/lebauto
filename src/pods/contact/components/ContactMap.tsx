interface Props {
  src: string;
}

export function ContactMap({ src }: Props) {
  return (
    <div className="w-full h-[400px]">
      <iframe
        title="Ubicación del concesionario"
        src={src}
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
