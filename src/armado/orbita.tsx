"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Cuánto se abre la curva en el medio del menú, en píxeles. */
const APERTURA = 16;
/** Centro de los íconos cuando la curva está cerrada. */
const CENTRO = 24;

/** El menú sobre una órbita: acomoda cada renglón en la curva y lleva la estrella hasta la pantalla actual. */
export function Orbita({ actual, children }: { actual: string | undefined; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const curva = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const acomodar = () => {
      const alto = el.offsetHeight;
      const x = (y: number) => Math.sin((Math.PI * y) / alto) * APERTURA;
      let hay = false;
      el.querySelectorAll<HTMLElement>("a, h2").forEach((renglon) => {
        const y = renglon.offsetTop + renglon.offsetHeight / 2;
        renglon.style.setProperty("--x", `${x(y).toFixed(1)}px`);
        if (renglon.getAttribute("aria-current") !== "page") return;
        hay = true;
        el.style.setProperty("--nave-x", `${x(y).toFixed(1)}px`);
        el.style.setProperty("--nave-y", `${renglon.offsetTop}px`);
      });
      el.dataset.nave = hay ? "si" : "no";
      const puntos = Array.from({ length: 33 }, (_, i) => (alto * i) / 32);
      curva.current?.setAttribute("d", `M${puntos.map((y) => `${(CENTRO + x(y)).toFixed(1)} ${y.toFixed(1)}`).join("L")}`);
    };
    acomodar();
    // Si la pantalla actual quedó fuera de la vista del menú, la trae.
    const renglon = el.querySelector<HTMLElement>('[aria-current="page"]');
    const menu = el.parentElement;
    if (renglon && menu && (renglon.offsetTop < menu.scrollTop || renglon.offsetTop + 90 > menu.scrollTop + menu.clientHeight)) menu.scrollTop = renglon.offsetTop - menu.clientHeight / 2;
    const mirar = new ResizeObserver(acomodar);
    mirar.observe(el);
    return () => mirar.disconnect();
  }, [actual]);

  return (
    <div className="orbita" ref={caja}>
      <svg aria-hidden="true"><path ref={curva} /></svg>
      <span className="nave" aria-hidden="true"><i /></span>
      {children}
    </div>
  );
}
