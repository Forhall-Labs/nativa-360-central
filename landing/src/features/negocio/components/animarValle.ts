import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Condiciones de gsap.matchMedia: sin animación si la persona la desactivó. */
export const CONDICIONES = {
  movimiento: "(prefers-reduced-motion: no-preference)",
  celular: "(max-width: 767px)",
};

type Condiciones = Record<keyof typeof CONDICIONES, boolean>;

/**
 * El único momento animado de la página (HU-01):
 * 1. al cargar, el frasco sube y el nombre se asienta, una sola vez;
 * 2. al hacer scroll, el frasco baja, se inclina y se aleja, "Nativa" y "360"
 *    se separan, las cápsulas se dispersan, los cerros se mueven en capas y la
 *    neblina sube hasta volverse el fondo de "Cómo llegar".
 * Con prefers-reduced-motion todo queda quieto y legible.
 */
export function animarValle(raiz: HTMLElement): gsap.MatchMedia {
  const mm = gsap.matchMedia(raiz);

  mm.add(CONDICIONES, (contexto) => {
    const { movimiento, celular } = contexto.conditions as Condiciones;
    if (!movimiento) return;

    const q = gsap.utils.selector(raiz);

    // La entrada anima una capa interna y el scroll la externa: si las dos
    // tocaran la misma propiedad, el scroll arrancaría desde el estado oculto.

    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .from(q("[data-frasco-entrada]"), { yPercent: 18, autoAlpha: 0, duration: 1.2 })
      .from(q("[data-entrada]"), { y: 40, autoAlpha: 0, stagger: 0.12, duration: 0.9 }, "<0.25")
      .from(q("[data-capsula]"), { scale: 0, autoAlpha: 0, stagger: 0.06, duration: 0.6 }, "<0.2");

    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: raiz,
          start: "top top",
          end: celular ? "+=70%" : "+=120%",
          pin: true,
          scrub: 1,
        },
      })
      .to(q("[data-frasco]"), { yPercent: celular ? 8 : 16, rotate: -8, scale: 0.85 }, 0)
      .to(q('[data-palabra="izquierda"]'), { xPercent: -28, autoAlpha: 0.15 }, 0)
      .to(q('[data-palabra="derecha"]'), { xPercent: 28, autoAlpha: 0.15 }, 0)
      .to(q("[data-capsula]"), { x: (i) => (i % 2 ? 160 : -160), y: -120, rotate: 220 }, 0)
      .to(q('[data-capa="fondo"]'), { yPercent: -6 }, 0)
      .to(q('[data-capa="medio"]'), { yPercent: -14 }, 0)
      .to(q('[data-capa="frente"]'), { yPercent: -24 }, 0)
      .to(q("[data-neblina]"), { yPercent: -60, autoAlpha: 1 }, 0)
      // La descripción se va antes de que la neblina la tape a medias.
      .to(q("[data-pie]"), { autoAlpha: 0, duration: 0.2 }, 0);
  });

  return mm;
}
