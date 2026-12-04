import { enlaceMapa, enlaceTelefono, type Negocio } from "../negocio";

/**
 * HU-01: dirección, teléfono, horario y mapa. Solo aparece lo que tiene dato,
 * así nunca queda una etiqueta vacía como "Horario:". En celular y tableta
 * van uno debajo del otro; desde 1024 px (lg), lado a lado.
 */
export function Contacto({ negocio }: Readonly<{ negocio: Negocio }>) {
  const { direccion, telefono, horario } = negocio;

  return (
    <section id="contacto" aria-labelledby="titulo-contacto" className="bg-neblina">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <h2
            id="titulo-contacto"
            className="text-marino text-4xl font-extrabold tracking-tight [font-stretch:125%] sm:text-6xl"
          >
            Cómo llegar
          </h2>
          <dl className="mt-8 grid gap-6 text-lg">
            {direccion ? (
              <div>
                <dt className="font-semibold">Dirección</dt>
                <dd className="text-marino text-2xl leading-tight font-semibold sm:text-3xl">
                  {direccion}
                </dd>
              </div>
            ) : null}
            {telefono ? (
              <div>
                <dt className="font-semibold">Teléfono</dt>
                <dd>
                  <a
                    href={enlaceTelefono(telefono)}
                    className="text-primario underline underline-offset-4"
                  >
                    {telefono}
                  </a>
                </dd>
              </div>
            ) : null}
            {horario ? (
              <div>
                <dt className="font-semibold">Horario</dt>
                <dd className="text-texto-suave whitespace-pre-line">{horario}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        {direccion ? (
          <iframe
            title={`Mapa: ${direccion}`}
            src={enlaceMapa(direccion)}
            loading="lazy"
            className="bg-fondo h-80 w-full border-0 lg:h-full lg:min-h-96"
          />
        ) : null}
      </div>
    </section>
  );
}
