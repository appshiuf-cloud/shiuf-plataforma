import type { Traducir } from "../../base/idioma.tsx";
import type { ProductoVigilado, Publicacion } from "./tipos.ts";

/** Diferencia con el precio mínimo, en %. Negativa = está por debajo. */
export function diferencia(precio: number, minimo: number): number {
  return minimo > 0 ? ((precio - minimo) / minimo) * 100 : 0;
}

/** Hay alerta cuando el precio baja del mínimo más de lo que la empresa tolera. */
export function esAlerta(precio: number, minimo: number, tolerancia: number): boolean {
  return minimo > 0 && precio < minimo * (1 - tolerancia / 100);
}

export type Alerta = Publicacion & { producto: ProductoVigilado; diferencia: number };

export function alertasDe(publicaciones: Publicacion[], productos: ProductoVigilado[], tolerancia: number): Alerta[] {
  const porId = new Map(productos.map((p) => [p.id, p]));
  return publicaciones
    .flatMap((x) => {
      const producto = porId.get(x.productoId);
      return producto && esAlerta(x.precio, producto.minimo, tolerancia) ? [{ ...x, producto, diferencia: diferencia(x.precio, producto.minimo) }] : [];
    })
    .sort((a, b) => a.diferencia - b.diferencia);
}

/** "12 % menos", "3 % más", "Igual". */
export function textoDiferencia(d: number, t: Traducir): string {
  const redondeada = Math.round(Math.abs(d));
  if (redondeada === 0) return d < 0 ? t("Menos de 1 % abajo") : t("Igual");
  return d < 0 ? t("{n} % menos", { n: redondeada }) : t("{n} % más", { n: redondeada });
}
