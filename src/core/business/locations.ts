// Sedes y teléfonos de Lebauto, en un único lugar: los usan la portada, contacto, vender tu coche, la navbar, el pie y
// los datos estructurados (AC-37).

export interface BusinessLocation {
  id: number;
  city: string;
  phone: string;
  address: string;
  addressLine2: string;
  hours: string[];
  hoursWeekend: string[];
}

export const locations: BusinessLocation[] = [
  {
    id: 1,
    city: "Madrid",
    phone: "+34 919 49 48 25",
    address: "Calle Límite 16",
    addressLine2: "Torrejón de Ardoz",
    hours: ["Lunes a viernes de 9:00 a 20:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00 y 16:00 a 20:00"],
  },
  {
    id: 2,
    city: "Barcelona",
    phone: "+34 932 71 33 33",
    address: "Calle Binéfar número 21-25",
    addressLine2: "Barcelona",
    hours: ["Lunes a viernes de 9:00 a 21:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00 y 16:00 a 21:00"],
  },
  {
    id: 3,
    city: "Valencia",
    phone: "+34 963 22 44 55",
    address: "Avenida del Puerto 45",
    addressLine2: "Valencia",
    hours: ["Lunes a viernes de 9:00 a 20:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00"],
  },
  {
    id: 4,
    city: "Sevilla",
    phone: "+34 954 33 22 11",
    address: "Calle Luis Montoto 102",
    addressLine2: "Sevilla",
    hours: ["Lunes a viernes de 9:30 a 20:30"],
    hoursWeekend: ["Sábados de 10:00 a 14:00"],
  },
  {
    id: 5,
    city: "Bilbao",
    phone: "+34 944 27 88 99",
    address: "Gran Vía Don Diego López de Haro 33",
    addressLine2: "Bilbao",
    hours: ["Lunes a viernes de 9:00 a 20:00"],
    hoursWeekend: ["Sábados de 10:00 a 14:00"],
  },
];

/** Sede de Madrid: la que se enseña donde solo cabe una (contacto, pie y botones de llamar). */
export const mainLocation = locations[0];

/** Horario de la sede principal, una línea por tramo (AC-38). */
export const mainOpeningHours = [...mainLocation.hours, ...mainLocation.hoursWeekend, "Domingos cerrado"];

/** Enlace para llamar a la sede principal: `tel:` va sin espacios. */
export const mainPhoneHref = `tel:${mainLocation.phone.replace(/\s/g, "")}`;
