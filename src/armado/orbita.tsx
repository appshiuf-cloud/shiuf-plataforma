"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** El menú: lleva la nave con la estrella hasta la pantalla actual. */
export function Orbita({ actual, children }: { actual: string | undefined; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const renglon = el.querySelector<HTMLElement>('[aria-current="page"]');
    const acomodar = () => {
      el.dataset.nave = renglon ? "si" : "no";
      if (renglon) el.style.setProperty("--nave-y", `${renglon.offsetTop}px`);
    };
    acomodar();
    // Si la pantalla actual quedó fuera de la vista del menú, la trae.
    const menu = el.parentElement;
    if (renglon && menu && (renglon.offsetTop < menu.scrollTop || renglon.offsetTop + 90 > menu.scrollTop + menu.clientHeight)) menu.scrollTop = renglon.offsetTop - menu.clientHeight / 2;
    const mirar = new ResizeObserver(acomodar);
    mirar.observe(el);
    return () => mirar.disconnect();
  }, [actual]);

  return (
    <div className="orbita" ref={caja}>
      <span className="nave" aria-hidden="true"><i /></span>
      {children}
    </div>
  );
}
