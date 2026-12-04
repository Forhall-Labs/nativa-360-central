import { cleanup, render, screen, within } from "@testing-library/react";
import { isValidElement, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { negocioDeRespaldo, type Negocio } from "../negocio";
import { Contacto } from "./Contacto";
import { CAPSULAS, FOTO_FRASCO, Valle, partirNombre } from "./Valle";

vi.mock("../api", () => ({ obtenerNegocio: vi.fn() }));
// La animación se prueba aparte (animarValle.test.ts); aquí solo el contenido.
vi.mock("./animarValle", () => ({ animarValle: vi.fn(() => ({ revert: vi.fn() })) }));
vi.mock("next/font/google", () => ({
  Archivo: () => ({ variable: "fuente-archivo" }),
}));

// Sin globals de Vitest, Testing Library no limpia sola entre tests.
afterEach(cleanup);

const NEGOCIO: Negocio = {
  nombre: "Nativa 360",
  descripcion: "Productos naturales y suplementos.",
  direccion: "50 m este de la Municipalidad de Pérez Zeledón",
  telefono: "2771-0000",
  whatsapp: null,
  correo: null,
  horario: "Lunes a viernes de 8:00 a. m. a 6:00 p. m.",
  instagram_url: null,
  facebook_url: null,
};

describe("Valle (HU-01)", () => {
  it("Positivo: muestra el nombre y la descripción", () => {
    render(<Valle nombre={NEGOCIO.nombre} descripcion={NEGOCIO.descripcion} />);

    expect(screen.getByRole("heading", { level: 1, name: "Nativa 360" })).toBeInTheDocument();
    expect(screen.getByText("Productos naturales y suplementos.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cómo llegar" })).toHaveAttribute("href", "#contacto");
  });

  it("Negativo: sin descripción muestra solo el nombre", () => {
    render(<Valle nombre="Nativa 360" descripcion={null} />);

    expect(screen.queryByText("Productos naturales y suplementos.")).toBeNull();
  });

  it("arma y limpia la animación con el elemento de la sección", async () => {
    const { animarValle } = await import("./animarValle");
    const revert = vi.fn();
    vi.mocked(animarValle).mockReturnValueOnce({ revert } as never);

    const { unmount } = render(<Valle nombre="Nativa 360" descripcion={null} />);
    unmount();

    expect(animarValle).toHaveBeenCalledWith(expect.any(HTMLElement));
    expect(revert).toHaveBeenCalled();
  });

  it("lo visual es decorativo para lectores de pantalla", () => {
    const { container } = render(<Valle nombre="Nativa 360" descripcion={null} />);

    expect(container.querySelector(".valle__escena")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".valle__cerros")).toHaveAttribute("aria-hidden", "true");
  });

  it("dibuja las cápsulas con una sola forma SVG y su profundidad", () => {
    const { container } = render(<Valle nombre="Nativa 360" descripcion={null} />);
    const capsulas = container.querySelectorAll("[data-capsula]");

    expect(capsulas).toHaveLength(CAPSULAS.length);
    expect(container.querySelectorAll("symbol#capsula")).toHaveLength(1);
    capsulas.forEach((capsula, i) => {
      expect(capsula.querySelector("use")).toHaveAttribute("href", "#capsula");
      expect(capsula).toHaveClass(`capsula--${CAPSULAS[i]?.profundidad}`);
    });
  });

  it("muestra la foto real del producto como decoración, sin texto alternativo", () => {
    const { container } = render(<Valle nombre="Nativa 360" descripcion={null} />);
    const foto = container.querySelector(".frasco__foto");

    expect(foto).toHaveAttribute("alt", "");
    expect(foto?.getAttribute("src")).toContain(encodeURIComponent(FOTO_FRASCO));
  });

  it('Validación: un nombre más largo que "Nativa" usa el título más chico', () => {
    render(<Valle nombre="Tienda Nativa 360" descripcion={null} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("valle__nombre--largo");
    cleanup();

    render(<Valle nombre="Nativa 360" descripcion={null} />);
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveClass("valle__nombre--largo");
  });
});

describe("partirNombre", () => {
  it.each([
    ["Nativa 360", ["Nativa", "360"]],
    ["Tienda Nativa 360", ["Tienda Nativa", "360"]],
    ["  Nativa  ", ["Nativa", ""]],
  ])("%s", (nombre, esperado) => {
    expect(partirNombre(nombre)).toEqual(esperado);
  });
});

describe("Contacto (HU-01)", () => {
  it("Positivo: muestra dirección, teléfono, horario y mapa", () => {
    render(<Contacto negocio={NEGOCIO} />);
    const seccion = screen.getByRole("region", { name: "Cómo llegar" });

    expect(within(seccion).getByText(NEGOCIO.direccion ?? "")).toBeInTheDocument();
    expect(within(seccion).getByRole("link", { name: "2771-0000" })).toHaveAttribute(
      "href",
      "tel:+50627710000",
    );
    expect(within(seccion).getByText(NEGOCIO.horario ?? "")).toBeInTheDocument();
    expect(within(seccion).getByTitle(`Mapa: ${NEGOCIO.direccion}`)).toHaveAttribute(
      "src",
      expect.stringContaining("https://www.google.com/maps?q="),
    );
  });

  it('Negativo: sin horario no aparece la línea ni la etiqueta "Horario"', () => {
    render(<Contacto negocio={{ ...NEGOCIO, horario: null }} />);

    expect(screen.queryByText(/Horario/)).toBeNull();
  });

  it("sin dirección no muestra la dirección ni el mapa", () => {
    render(<Contacto negocio={{ ...NEGOCIO, direccion: null, telefono: null }} />);

    expect(screen.queryByText("Dirección")).toBeNull();
    expect(screen.queryByText("Teléfono")).toBeNull();
    expect(screen.queryByTitle(/Mapa/)).toBeNull();
  });

  it("Error: con el respaldo muestra dirección y teléfono, sin mensajes técnicos", () => {
    render(<Contacto negocio={negocioDeRespaldo("2771-0000")} />);

    expect(screen.getByText("50 m este de la Municipalidad de Pérez Zeledón")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "2771-0000" })).toBeInTheDocument();
    expect(screen.queryByText(/error|api|fetch/i)).toBeNull();
  });

  it("Validación: una columna en celular y tableta, dos lado a lado desde lg", () => {
    render(<Contacto negocio={NEGOCIO} />);
    const grilla = screen.getByRole("region", { name: "Cómo llegar" }).firstElementChild;

    expect(grilla).toHaveClass("grid", "lg:grid-cols-2");
    expect(grilla?.className).not.toMatch(/(^|\s)(sm|md):grid-cols/);
  });
});

describe("página y layout", () => {
  it("la página arma la presentación y el contacto con la información de la API", async () => {
    const { obtenerNegocio } = await import("../api");
    vi.mocked(obtenerNegocio).mockResolvedValue(NEGOCIO);
    const { default: Home, revalidate } = await import("@/app/page");

    render(await Home());

    expect(screen.getByRole("heading", { level: 1, name: "Nativa 360" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Cómo llegar" })).toBeInTheDocument();
    expect(revalidate).toBe(300);
  });

  it("el layout declara el idioma español", async () => {
    const { default: RootLayout } = await import("@/app/layout");

    const html: unknown = RootLayout({ children: <p>hola</p>, params: Promise.resolve({}) });

    expect(isValidElement(html)).toBe(true);
    expect((html as ReactElement<{ lang: string }>).props.lang).toBe("es");
  });
});
