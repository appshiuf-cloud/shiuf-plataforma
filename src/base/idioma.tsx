"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { comoCuantos, comoNumero, comoPlata } from "./formato.ts";
import { preferencias } from "./preferencias.ts";
import type { Moneda } from "./tipos.ts";

export type Traducir = (texto: string, datos?: Record<string, string | number>) => string;
export type Diccionario = Record<string, string>;
const Contexto = createContext<Diccionario>({});

/** Aplica idioma y tema a la página, y reparte el diccionario que arma src/armado/textos.ts. */
export function ProveedorTextos({ ingles, children }: { ingles: Diccionario; children: ReactNode }) {
  const [{ idioma, tema }] = preferencias.useValor();
  useEffect(() => {
    document.documentElement.lang = idioma === "es" ? "es-AR" : "en";
    document.documentElement.dataset.tema = tema;
  }, [idioma, tema]);
  return <Contexto value={ingles}>{children}</Contexto>;
}

/** El texto en español es la clave. Si falta la traducción se ve en español, y lo avisa textos.test.ts. */
export function useTexto() {
  const ingles = useContext(Contexto);
  const [{ idioma }] = preferencias.useValor();
  return useMemo(() => {
    const t: Traducir = (texto, datos) => {
      const base = idioma === "es" ? texto : (ingles[texto] ?? texto);
      return datos ? base.replace(/\{(\w+)\}/g, (_, clave: string) => String(datos[clave] ?? "")) : base;
    };
    return {
      t,
      idioma,
      plata: (monto: number, moneda?: Moneda) => comoPlata(monto, moneda, idioma),
      numero: (n: number) => comoNumero(n, idioma),
      cuantos: (n: number, uno: string, varios: string) => comoCuantos(n, t(uno), t(varios), idioma),
      /** "Pedido 1048": traduce "Pedido {n}" y pone el número. */
      frase: (texto: string) => {
        const n = /\d+/.exec(texto)?.[0];
        return n ? t(texto.replace(n, "{n}"), { n }) : t(texto);
      },
      /** "Hoy, 9:12": traduce el día y deja la hora. */
      momento: (cuando: string) => {
        const [dia, ...resto] = cuando.split(", ");
        return [t(dia), ...resto].join(", ");
      },
    };
  }, [idioma, ingles]);
}
