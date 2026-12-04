import { z } from "zod";

/** Respuesta de `GET /negocio` (HU-01). Los campos sin dato llegan como `null`. */
export const negocioSchema = z.object({
  nombre: z.string().min(1),
  descripcion: z.string().nullable(),
  direccion: z.string().nullable(),
  telefono: z.string().nullable(),
  whatsapp: z.string().nullable(),
  correo: z.string().nullable(),
  horario: z.string().nullable(),
  instagram_url: z.string().nullable(),
  facebook_url: z.string().nullable(),
});

export type Negocio = z.infer<typeof negocioSchema>;

/** Dirección de la tienda según el SRS; se muestra aunque la API no responda. */
export const DIRECCION_RESPALDO = "50 m este de la Municipalidad de Pérez Zeledón";

/**
 * Información mínima cuando la API no responde (RNF-03): nombre, dirección y,
 * si está configurado, el teléfono de `TELEFONO_RESPALDO`. Lo demás se oculta.
 */
export function negocioDeRespaldo(telefono = process.env.TELEFONO_RESPALDO): Negocio {
  const telefonoLimpio = telefono?.trim() ?? "";
  return {
    nombre: "Nativa 360",
    descripcion: null,
    direccion: DIRECCION_RESPALDO,
    telefono: telefonoLimpio.length > 0 ? telefonoLimpio : null,
    whatsapp: null,
    correo: null,
    horario: null,
    instagram_url: null,
    facebook_url: null,
  };
}

/** Enlace `tel:` con el código de Costa Rica, para llamar desde el celular. */
export function enlaceTelefono(telefono: string): string {
  return `tel:+506${telefono.replace(/\D/g, "")}`;
}

/** Mapa de Google sin clave de API, centrado en la dirección de la tienda. */
export function enlaceMapa(direccion: string): string {
  const consulta = encodeURIComponent(`${direccion}, Pérez Zeledón, Costa Rica`);
  return `https://www.google.com/maps?q=${consulta}&output=embed`;
}
