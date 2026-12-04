import { type Negocio, negocioDeRespaldo, negocioSchema } from "./negocio";

/** La página se regenera cada 5 minutos: un cambio en el admin aparece solo. */
export const NEGOCIO_REVALIDAR_SEGUNDOS = 300;

/** Si la API tarda más que esto, la página sigue con la información de respaldo. */
export const NEGOCIO_TIEMPO_MAXIMO_MS = 5000;

/**
 * HU-01: lee `GET /negocio`. Nunca lanza: si la API no está configurada, no
 * responde, responde con error o con datos inválidos, devuelve el respaldo y la
 * página carga igual, sin mensajes técnicos.
 */
export async function obtenerNegocio(apiUrl = process.env.NEXT_PUBLIC_API_URL): Promise<Negocio> {
  if (!apiUrl) return negocioDeRespaldo();

  try {
    const base = apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
    const respuesta = await fetch(new URL("negocio", base), {
      next: { revalidate: NEGOCIO_REVALIDAR_SEGUNDOS, tags: ["negocio"] },
      signal: AbortSignal.timeout(NEGOCIO_TIEMPO_MAXIMO_MS),
    });
    if (!respuesta.ok) return negocioDeRespaldo();

    const datos = negocioSchema.safeParse(await respuesta.json());
    return datos.success ? datos.data : negocioDeRespaldo();
  } catch {
    return negocioDeRespaldo();
  }
}
