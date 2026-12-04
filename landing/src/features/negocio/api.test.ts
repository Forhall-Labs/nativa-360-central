import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NEGOCIO_REVALIDAR_SEGUNDOS, obtenerNegocio } from "./api";
import { DIRECCION_RESPALDO, enlaceMapa, enlaceTelefono, type Negocio } from "./negocio";

const NEGOCIO: Negocio = {
  nombre: "Nativa 360",
  descripcion: "Productos naturales y suplementos.",
  direccion: "50 m este de la Municipalidad de Pérez Zeledón",
  telefono: "2771-0000",
  whatsapp: "8888-0000",
  correo: null,
  horario: "Lunes a viernes de 8:00 a. m. a 6:00 p. m.",
  instagram_url: null,
  facebook_url: null,
};

const fetchMock = vi.fn<typeof fetch>();

function responde(cuerpo: unknown, status = 200): void {
  fetchMock.mockResolvedValue(new Response(JSON.stringify(cuerpo), { status }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TELEFONO_RESPALDO", "2771-0000");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

describe("obtenerNegocio (HU-01)", () => {
  it("Positivo: devuelve la información de GET /negocio", async () => {
    responde(NEGOCIO);

    await expect(obtenerNegocio("https://api.example")).resolves.toEqual(NEGOCIO);
  });

  it("Positivo: pide la ruta correcta con revalidación (ISR) y un tiempo máximo", async () => {
    responde(NEGOCIO);

    await obtenerNegocio("https://api.example/v1/");

    const [url, opciones] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://api.example/v1/negocio");
    expect(opciones).toMatchObject({
      next: { revalidate: NEGOCIO_REVALIDAR_SEGUNDOS, tags: ["negocio"] },
    });
    expect(opciones?.signal).toBeInstanceOf(AbortSignal);
  });

  it("Negativo: los campos sin dato se conservan como null", async () => {
    responde({ ...NEGOCIO, horario: null });

    const negocio = await obtenerNegocio("https://api.example");

    expect(negocio.horario).toBeNull();
  });

  it("Error: si la API no responde, devuelve la dirección y el teléfono de respaldo", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const negocio = await obtenerNegocio("https://api.example");

    expect(negocio).toMatchObject({
      nombre: "Nativa 360",
      direccion: DIRECCION_RESPALDO,
      telefono: "2771-0000",
      horario: null,
    });
  });

  it.each([404, 503])("Error: si la API responde %i, usa el respaldo", async (status) => {
    responde({ message: "error" }, status);

    await expect(obtenerNegocio("https://api.example")).resolves.toMatchObject({
      direccion: DIRECCION_RESPALDO,
    });
  });

  it("Error: si la respuesta no tiene la forma esperada, usa el respaldo", async () => {
    responde({ nombre: "" });

    await expect(obtenerNegocio("https://api.example")).resolves.toMatchObject({
      direccion: DIRECCION_RESPALDO,
    });
  });

  it("sin NEXT_PUBLIC_API_URL no llama a la red y usa el respaldo", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");

    await expect(obtenerNegocio()).resolves.toMatchObject({ direccion: DIRECCION_RESPALDO });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sin TELEFONO_RESPALDO configurado, el respaldo no inventa un teléfono", async () => {
    vi.stubEnv("TELEFONO_RESPALDO", "   ");
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(obtenerNegocio("https://api.example")).resolves.toMatchObject({
      telefono: null,
    });
  });
});

describe("enlaces del contacto", () => {
  it("arma el enlace tel: con el código de Costa Rica", () => {
    expect(enlaceTelefono("2771-0000")).toBe("tel:+50627710000");
  });

  it("arma el mapa con la dirección codificada", () => {
    expect(enlaceMapa("50 m este & más")).toBe(
      "https://www.google.com/maps?q=50%20m%20este%20%26%20m%C3%A1s%2C%20P%C3%A9rez%20Zeled%C3%B3n%2C%20Costa%20Rica&output=embed",
    );
  });
});
