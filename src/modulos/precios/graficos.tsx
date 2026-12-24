import { plata } from "@/base/formato.ts";

/** Cada punto es una publicación; la línea es el precio mínimo. Se ve de un vistazo quién quedó abajo. */
export function Regla({ minimo, precios }: { minimo: number; precios: { precio: number; abajo: boolean; quien: string }[] }) {
  const todos = [minimo, ...precios.map((p) => p.precio)];
  const bajo = Math.min(...todos) * 0.98;
  const alto = Math.max(...todos) * 1.02;
  const x = (n: number) => `${((n - bajo) / (alto - bajo)) * 100}%`;
  const abajo = precios.filter((p) => p.abajo).length;
  return (
    <div className="regla" role="img" aria-label={`${precios.length} publicaciones, ${abajo} por debajo de ${plata(minimo)}`}>
      <i className="regla-abajo" style={{ width: x(minimo) }} />
      <i className="regla-minimo" style={{ left: x(minimo) }} />
      {precios.map((p) => <i key={p.quien} className={p.abajo ? "punto mal" : "punto"} style={{ left: x(p.precio) }} title={`${p.quien}: ${plata(p.precio)}`} />)}
    </div>
  );
}

/** Precio de los últimos siete días contra el mínimo. */
export function Linea({ historia, minimo }: { historia: number[]; minimo: number }) {
  const ANCHO = 560, ALTO = 150, BORDE = 14;
  const bajo = Math.min(minimo, ...historia) * 0.97;
  const alto = Math.max(minimo, ...historia) * 1.03;
  const x = (i: number) => BORDE + (i / (historia.length - 1)) * (ANCHO - BORDE * 2);
  const y = (n: number) => ALTO - ((n - bajo) / (alto - bajo)) * ALTO;
  const camino = historia.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join("");
  const ultimo = historia.length - 1;
  return (
    <svg className="linea" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={`Pasó de ${plata(historia[0])} a ${plata(historia[ultimo])} en siete días. El mínimo es ${plata(minimo)}.`}>
      <line x1="0" x2={ANCHO} y1={y(minimo)} y2={y(minimo)} className="linea-minimo" />
      <path d={camino} className="linea-precio" />
      <circle cx={x(ultimo)} cy={y(historia[ultimo])} r="6" className={historia[ultimo] < minimo ? "mal" : undefined} />
    </svg>
  );
}
