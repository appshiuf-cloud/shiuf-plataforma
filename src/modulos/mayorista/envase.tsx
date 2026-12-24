import { Foto } from "@/base/diseno/foto.tsx";
import type { Envase, Producto } from "./tipos.ts";

/** Dibujos para productos sin foto. Cuando haya fotos, se usan solo como respaldo. */
const FORMAS: Record<Envase, { cuerpo: string; tapa?: string; etiqueta: [number, number, number, number] }> = {
  bolsa: { cuerpo: "M17 14c10-3 20-3 30 0l3 38c0 3-2 5-5 5H19c-3 0-5-2-5-5z", tapa: "M18 8h28l1 7c-10-3-20-3-30 0z", etiqueta: [21, 27, 22, 17] },
  botella: { cuerpo: "M28 16h8c0 6 7 8 7 16v21c0 3-2 5-5 5H26c-3 0-5-2-5-5V32c0-8 7-10 7-16z", tapa: "M27 7h10v8H27z", etiqueta: [21, 36, 22, 13] },
  frasco: { cuerpo: "M18 19h28c3 2 4 5 4 9v24c0 4-2 6-6 6H20c-4 0-6-2-6-6V28c0-4 1-7 4-9z", tapa: "M18 9h28v9H18z", etiqueta: [14, 31, 36, 16] },
  caja: { cuerpo: "M12 20h40v34c0 2-1 3-3 3H15c-2 0-3-1-3-3z", tapa: "M16 11h32l4 9H12z", etiqueta: [22, 30, 20, 15] },
  lata: { cuerpo: "M16 13c0-5 32-5 32 0v38c0 6-32 6-32 0z", tapa: "M16 13c0-5 32-5 32 0s-32 5-32 0z", etiqueta: [16, 26, 32, 18] },
  bidon: { cuerpo: "M15 24l9-9h20c3 0 5 2 5 5v33c0 3-2 5-5 5H20c-3 0-5-2-5-5z", tapa: "M22 7h10v8H22z", etiqueta: [21, 31, 22, 17] },
};

export function DibujoEnvase({ envase, tinte }: { envase: Envase; tinte: string }) {
  const { cuerpo, tapa, etiqueta: [x, y, ancho, alto] } = FORMAS[envase];
  return (
    <svg className="envase" viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="58.500" rx="19" ry="3" fill="rgb(40 36 60 / .22)" />
      <path d={cuerpo} fill={tinte} />
      {tapa && <path d={tapa} fill={`color-mix(in srgb, ${tinte}, #14131c 35%)`} />}
      <rect x={x} y={y} width={ancho} height={alto} fill="#f3efe8" rx="1.500" />
      <rect x={x + 4} y={y + 4} width={ancho * 0.5} height="2.600" rx="1.300" fill={tinte} />
      <rect x={x + 4} y={y + 9} width={ancho * 0.3} height="2.200" rx="1.100" fill={tinte} opacity=".5" />
      <path d="M22 24v26" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".28" />
    </svg>
  );
}

/** La portada del producto, o su dibujo si todavía no tiene foto. */
export function FotoProducto({ producto, className }: { producto: Pick<Producto, "fotos" | "envase" | "tinte">; className?: string }) {
  return <Foto src={producto.fotos[0]} className={className} respaldo={<DibujoEnvase envase={producto.envase} tinte={producto.tinte} />} />;
}
