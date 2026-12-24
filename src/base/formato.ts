import type { Moneda } from "./tipos.ts";

const entero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/** "$ 85.000" o "US$ 85". Así escribe los precios la marca: signo separado (sin que corte el renglón) y punto de mil. */
export function plata(monto: number, moneda: Moneda = "ARS"): string {
  return `${moneda === "USD" ? "US$" : "$"}\u00a0${entero.format(Math.round(monto))}`;
}

export const numero = (n: number) => entero.format(n);

export function cuantos(n: number, uno: string, varios: string): string {
  return `${numero(n)} ${n === 1 ? uno : varios}`;
}

/** Compara sin acentos ni mayúsculas. */
export function coincide(texto: string, busqueda: string): boolean {
  const limpiar = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return limpiar(texto).includes(limpiar(busqueda.trim()));
}

export function direccionDe(nombre: string): string {
  return nombre
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
