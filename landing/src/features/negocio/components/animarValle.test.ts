import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * GSAP se simula: el test revisa la coreografía (qué se anima y con qué
 * ScrollTrigger), no los píxeles, que ya se revisan en el navegador.
 */
const { gsapMock, timelines, condiciones } = vi.hoisted(() => {
  const timelines: { vars: Record<string, unknown>; pasos: unknown[][] }[] = [];
  const condiciones: { add?: (contexto: { conditions: object }) => void } = {};
  const gsapMock = {
    registerPlugin: vi.fn(),
    matchMedia: vi.fn(() => ({
      add: vi.fn((_queries: object, fn: (contexto: { conditions: object }) => void) => {
        condiciones.add = fn;
      }),
      revert: vi.fn(),
    })),
    utils: { selector: vi.fn(() => (selector: string) => selector) },
    timeline: vi.fn((vars: Record<string, unknown>) => {
      const registro = { vars, pasos: [] as unknown[][] };
      timelines.push(registro);
      const cadena = {
        from: (...paso: unknown[]) => {
          registro.pasos.push(["from", ...paso]);
          return cadena;
        },
        to: (...paso: unknown[]) => {
          registro.pasos.push(["to", ...paso]);
          return cadena;
        },
      };
      return cadena;
    }),
  };
  return { gsapMock, timelines, condiciones };
});

vi.mock("gsap", () => ({ gsap: gsapMock }));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: { name: "ScrollTrigger" } }));

const { animarValle, CONDICIONES } = await import("./animarValle");

beforeEach(() => {
  timelines.length = 0;
});

describe("animarValle (HU-01)", () => {
  it("registra ScrollTrigger y usa matchMedia limitado a la sección", () => {
    const raiz = document.createElement("section");

    const mm = animarValle(raiz);

    expect(gsapMock.registerPlugin).toHaveBeenCalledWith({ name: "ScrollTrigger" });
    expect(gsapMock.matchMedia).toHaveBeenCalledWith(raiz);
    expect(mm.add).toHaveBeenCalledWith(CONDICIONES, expect.any(Function));
    expect(CONDICIONES.movimiento).toBe("(prefers-reduced-motion: no-preference)");
  });

  it("con prefers-reduced-motion no anima nada", () => {
    animarValle(document.createElement("section"));

    condiciones.add?.({ conditions: { movimiento: false, celular: false } });

    expect(timelines).toHaveLength(0);
  });

  it("en computadora: entrada al cargar y frasco ligado al scroll", () => {
    const raiz = document.createElement("section");
    animarValle(raiz);

    condiciones.add?.({ conditions: { movimiento: true, celular: false } });

    const [entrada, scroll] = timelines;
    expect(entrada?.pasos.map((paso) => paso[1])).toEqual([
      "[data-frasco-entrada]",
      "[data-entrada]",
      "[data-capsula]",
    ]);
    expect(scroll?.vars.scrollTrigger).toEqual({
      trigger: raiz,
      start: "top top",
      end: "+=120%",
      pin: true,
      scrub: 1,
    });
    expect(scroll?.pasos[0]).toEqual([
      "to",
      "[data-frasco]",
      { yPercent: 16, rotate: -8, scale: 0.85 },
      0,
    ]);
    const capsulas = scroll?.pasos.find((paso) => paso[1] === "[data-capsula]")?.[2] as {
      x: (i: number) => number;
    };
    expect([capsulas.x(0), capsulas.x(1)]).toEqual([-160, 160]);
  });

  it("en celular el recorrido del scroll es más corto", () => {
    animarValle(document.createElement("section"));

    condiciones.add?.({ conditions: { movimiento: true, celular: true } });

    expect(timelines[1]?.vars.scrollTrigger).toMatchObject({ end: "+=70%" });
    expect(timelines[1]?.pasos[0]).toEqual([
      "to",
      "[data-frasco]",
      { yPercent: 8, rotate: -8, scale: 0.85 },
      0,
    ]);
  });
});
