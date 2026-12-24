"use client";

import { useEffect, useRef } from "react";

/** Un número que sube hasta su valor al aparecer. Con movimiento reducido queda quieto. */
export function Contador({ valor, formato }: { valor: number; formato: (n: number) => string }) {
  const caja = useRef<HTMLSpanElement>(null);
  const antes = useRef(0);

  useEffect(() => {
    const el = caja.current;
    const desde = antes.current;
    if (!el || desde === valor || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inicio = performance.now();
    let cuadro = 0;
    const paso = (ahora: number) => {
      const avance = Math.min(1, (ahora - inicio) / 900);
      el.textContent = formato(Math.round(desde + (valor - desde) * (1 - (1 - avance) ** 4)));
      if (avance < 1) cuadro = requestAnimationFrame(paso);
      else antes.current = valor;
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valor, formato]);

  return <span ref={caja}>{formato(valor)}</span>;
}
