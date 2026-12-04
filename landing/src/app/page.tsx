import { obtenerNegocio } from "@/features/negocio/api";
import { Contacto } from "@/features/negocio/components/Contacto";
import { Valle } from "@/features/negocio/components/Valle";

// ISR: se genera en el servidor y se regenera cada 5 minutos (igual que la
// lectura de la API en obtenerNegocio). Tiene que ser un número literal.
export const revalidate = 300;

export default async function Home() {
  const negocio = await obtenerNegocio();

  return (
    <main className="flex-1">
      <Valle nombre={negocio.nombre} descripcion={negocio.descripcion} />
      <Contacto negocio={negocio} />
    </main>
  );
}
