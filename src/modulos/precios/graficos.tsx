"use client";

import { useId } from "react";
import { useTexto } from "@/base/idioma.tsx";

/** Cada punto es una publicación; la línea es el precio mínimo. Se ve de un vistazo quién quedó abajo. */
export function Regla({ minimo, precios }: { minimo: number; precios: { precio: number; abajo: boolean; quien: string }[] }) {
  const { t, plata } = useTexto();
  const todos = [minimo, ...precios.map((p) => p.precio)];
  const bajo = Math.min(...todos) * 0.98;
  const alto = Math.max(...todos) * 1.02;
  const x = (n: number) => `${((n - bajo) / (alto - bajo)) * 100}%`;
  const abajo = precios.filter((p) => p.abajo).length;
  return (
    <div className="regla" role="img" aria-label={t("{total} publicaciones, {abajo} por debajo de {precio}", { total: precios.length, abajo, precio: plata(minimo) })}>
      <i className="regla-abajo" style={{ width: x(minimo) }} />
      <i className="regla-minimo" style={{ left: x(minimo) }} />
      {precios.map((p) => <i key={p.quien} className={p.abajo ? "punto mal" : "punto"} style={{ left: x(p.precio) }} title={`${p.quien}: ${plata(p.precio)}`} />)}
    </div>
  );
}

/** Precio de los últimos siete días contra el mínimo. */
export function Linea({ historia, minimo }: { historia: number[]; minimo: number }) {
  const { t, plata } = useTexto();
  const id = useId();
  const ANCHO = 560, ALTO = 150, BORDE = 14;
  const bajo = Math.min(minimo, ...historia) * 0.97;
  const alto = Math.max(minimo, ...historia) * 1.03;
  const x = (i: number) => BORDE + (i / (historia.length - 1)) * (ANCHO - BORDE * 2);
  const y = (n: number) => ALTO - ((n - bajo) / (alto - bajo)) * ALTO;
  const camino = historia.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("");
  const ultimo = historia.length - 1;
  return (
    <svg className="linea" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={t("Pasó de {antes} a {ahora} en siete días. El mínimo es {minimo}.", { antes: plata(historia[0]), ahora: plata(historia[ultimo]), minimo: plata(minimo) })}>
      <defs>
        <linearGradient id={`${id}t`}>{["--g1", "--g2", "--g3"].map((c, i) => <stop key={c} offset={i / 2} style={{ stopColor: `var(${c})` }} />)}</linearGradient>
        <linearGradient id={`${id}f`} x2="0" y2="1"><stop style={{ stopColor: "var(--g2)", stopOpacity: 0.34 }} /><stop offset="1" style={{ stopColor: "var(--g2)", stopOpacity: 0 }} /></linearGradient>
      </defs>
      <line x1="0" x2={ANCHO} y1={y(minimo)} y2={y(minimo)} className="linea-minimo" />
      <path d={`${camino}L${x(ultimo)} ${ALTO}L${x(0)} ${ALTO}Z`} fill={`url(#${id}f)`} />
      <path d={camino} className="linea-precio" stroke={`url(#${id}t)`} />
      <circle cx={x(ultimo)} cy={y(historia[ultimo])} r="8" className={historia[ultimo] < minimo ? "mal" : undefined} />
    </svg>
  );
}
