import type { Idioma } from "./preferencias.ts";
import type { Moneda } from "./tipos.ts";

const entero = {
  es: new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }),
  en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
};

/** "$ 85.000" o "US$ 85". Así escribe los precios la marca: signo separado (sin que corte el renglón) y punto de mil. */
export function comoPlata(monto: number, moneda: Moneda = "ARS", idioma: Idioma = "es"): string {
  return `${moneda === "USD" ? "US$" : "$"}\u00a0${entero[idioma].format(Math.round(monto))}`;
}

export const comoNumero = (n: number, idioma: Idioma = "es") => entero[idioma].format(n);

export function comoCuantos(n: number, uno: string, varios: string, idioma: Idioma = "es"): string {
  return `${comoNumero(n, idioma)} ${n === 1 ? uno : varios}`;
}

/** Compara sin acentos ni mayúsculas. */
export function coincide(texto: string, busqueda: string): boolean {
  const limpiar = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return limpiar(texto).includes(limpiar(busqueda.trim()));
}

/** Solo los dígitos de lo que se escribió: "$ 85.000" es 85000. */
export const soloNumero = (texto: string) => Number(texto.replace(/\D/g, ""));

export function direccionDe(nombre: string): string {
  return nombre
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
