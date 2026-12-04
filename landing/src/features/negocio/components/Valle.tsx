"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import Image from "next/image";
import { useRef } from "react";
import { animarValle } from "./animarValle";

gsap.registerPlugin(useGSAP);

type Profundidad = "lejos" | "medio" | "cerca";

/**
 * Cápsulas alrededor del frasco: posición en % del escenario, giro inicial y
 * profundidad. Como en una foto de producto, las de lejos y la de cerca salen
 * desenfocadas y solo las del medio quedan nítidas, a la distancia del frasco.
 */
export const CAPSULAS: readonly { x: number; y: number; giro: number; profundidad: Profundidad }[] =
  [
    { x: 22, y: 30, giro: -35, profundidad: "lejos" },
    { x: 74, y: 24, giro: 50, profundidad: "medio" },
    { x: 16, y: 62, giro: 20, profundidad: "medio" },
    { x: 82, y: 58, giro: -60, profundidad: "cerca" },
    { x: 30, y: 82, giro: 75, profundidad: "medio" },
    { x: 68, y: 86, giro: -15, profundidad: "lejos" },
  ];

/**
 * Una cápsula de gelatina de dos piezas: el cuerpo blanco y la tapa de color,
 * un poco más ancha, montada encima. El brillo de arriba y la sombra de abajo
 * le dan volumen. Se dibuja una vez y cada cápsula la reutiliza con <use>.
 */
function FormaCapsula() {
  return (
    <svg className="valle__definiciones" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="capsula-tapa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="capsula__tono capsula__tono--claro" />
          <stop offset="0.45" className="capsula__tono capsula__tono--medio" />
          <stop offset="1" className="capsula__tono capsula__tono--oscuro" />
        </linearGradient>
        <linearGradient id="capsula-cuerpo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="capsula__tono capsula__tono--blanco" />
          <stop offset="0.55" className="capsula__tono capsula__tono--neblina" />
          <stop offset="1" className="capsula__tono capsula__tono--sombra" />
        </linearGradient>
        <linearGradient id="capsula-brillo" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="capsula__tono capsula__tono--blanco" stopOpacity="0" />
          <stop offset="0.3" className="capsula__tono capsula__tono--blanco" stopOpacity="0.85" />
          <stop offset="0.75" className="capsula__tono capsula__tono--blanco" stopOpacity="0.6" />
          <stop offset="1" className="capsula__tono capsula__tono--blanco" stopOpacity="0" />
        </linearGradient>
        <symbol id="capsula" viewBox="0 0 100 40">
          <path d="M44 3h37a17 17 0 0 1 0 34H44Z" fill="url(#capsula-cuerpo)" />
          <path d="M56 1H20a19 19 0 0 0 0 38h36Z" fill="url(#capsula-tapa)" />
          <path d="M56 1.5v37" className="capsula__union" />
          <rect x="9" y="7" width="84" height="5" rx="2.5" fill="url(#capsula-brillo)" />
          <path d="M14 31.5q36 4.5 72 0" className="capsula__reflejo" />
        </symbol>
      </defs>
    </svg>
  );
}

/** Foto real de un producto de la tienda, con fondo transparente. */
export const FOTO_FRASCO = "/productos/bisglicinato-magnesio.webp";

/** Con más letras que "Nativa", la primera parte usa un tamaño menor para no tapar el frasco. */
const LETRAS_TITULO_GRANDE = 7;

/** "Nativa 360" → ["Nativa", "360"]: el nombre se parte alrededor del frasco. */
export function partirNombre(nombre: string): [string, string] {
  const corte = nombre.trim().lastIndexOf(" ");
  if (corte < 0) return [nombre.trim(), ""];
  return [nombre.slice(0, corte).trim(), nombre.slice(corte + 1).trim()];
}

type Props = Readonly<{ nombre: string; descripcion: string | null }>;

/**
 * HU-01: presentación del negocio. El valle de Pérez Zeledón al amanecer, con
 * la foto de un producto de la tienda al centro. Lo visual es decorativo (aria-hidden); el
 * nombre y la descripción son texto real.
 */
export function Valle({ nombre, descripcion }: Props) {
  const raiz = useRef<HTMLElement>(null);
  const [izquierda, derecha] = partirNombre(nombre);

  useGSAP(
    () => {
      if (!raiz.current) return;
      const mm = animarValle(raiz.current);
      return () => mm.revert();
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} aria-labelledby="titulo-negocio" className="valle">
      <div className="valle__cielo" aria-hidden="true" />

      <svg
        className="valle__cerros"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          data-capa="fondo"
          className="valle__cerro valle__cerro--fondo"
          d="M0 190C120 160 210 92 330 104S520 178 640 150 820 58 960 70 1150 160 1270 142 1400 96 1440 100V400H0Z"
        />
        <path
          data-capa="medio"
          className="valle__cerro valle__cerro--medio"
          d="M0 262C150 236 250 186 390 196S600 262 760 246 980 168 1130 176 1340 240 1440 228V400H0Z"
        />
        <path
          data-capa="frente"
          className="valle__cerro valle__cerro--frente"
          d="M0 318C180 300 320 270 470 282S760 336 940 322 1220 276 1440 290V400H0Z"
        />
      </svg>

      <div className="valle__escena" aria-hidden="true">
        <FormaCapsula />
        {CAPSULAS.map((capsula) => (
          <span
            key={`${capsula.x}-${capsula.y}`}
            data-capsula
            className={`capsula capsula--${capsula.profundidad}`}
            style={{
              left: `${capsula.x}%`,
              top: `${capsula.y}%`,
              rotate: `${capsula.giro}deg`,
            }}
          >
            <svg viewBox="0 0 100 40" focusable="false">
              <use href="#capsula" />
            </svg>
          </span>
        ))}

        <div data-frasco className="frasco">
          <div data-frasco-entrada>
            <Image
              src={FOTO_FRASCO}
              alt=""
              width={1024}
              height={1536}
              preload
              sizes="(max-width: 767px) 220px, 350px"
              className="frasco__foto"
            />
          </div>
        </div>
      </div>

      <div className="valle__texto">
        <h1
          id="titulo-negocio"
          className={
            izquierda.length > LETRAS_TITULO_GRANDE
              ? "valle__nombre valle__nombre--largo"
              : "valle__nombre"
          }
        >
          <span data-palabra="izquierda">
            <span data-entrada>{izquierda}</span>
          </span>{" "}
          {derecha ? (
            <span data-palabra="derecha">
              <span data-entrada>{derecha}</span>
            </span>
          ) : null}
        </h1>
        <div data-pie className="valle__pie">
          {descripcion ? <p className="valle__descripcion">{descripcion}</p> : null}
          <a href="#contacto" className="valle__enlace">
            Cómo llegar
          </a>
        </div>
      </div>

      <div data-neblina className="valle__neblina" aria-hidden="true" />
    </section>
  );
}
