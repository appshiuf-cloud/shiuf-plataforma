"use client";

import { useMemo } from "react";
import { useTexto } from "@/base/idioma.tsx";
import { SEMANA, comoHora, diaDeSemana, edadDe, numeroDe } from "./logica.ts";
import type { Ficha, Turno } from "./tipos.ts";

/** Fechas y edades dichas como las dice una persona, en el idioma elegido. */
export function useCuando(hoy: string) {
  const { t, idioma, cuantos } = useTexto();
  return useMemo(() => {
    const mes = new Intl.DateTimeFormat(idioma === "es" ? "es-AR" : "en-US", { day: "numeric", month: "short", timeZone: "UTC" });
    const dia = (f: string) => `${t(SEMANA[diaDeSemana(f)].nombre)} ${numeroDe(f)}`;
    const corto = (f: string) => `${t(SEMANA[diaDeSemana(f)].corto)} ${numeroDe(f)}`;
    const edad = (nacio: string) => {
      const { n, de } = edadDe(nacio, hoy);
      if (de === "falta") return t("semana {n} de embarazo", { n });
      if (de === "dias") return cuantos(n, "día", "días");
      return de === "semanas" ? cuantos(n, "semana", "semanas") : cuantos(n, "mes", "meses");
    };
    return {
      dia, corto, edad,
      fecha: (f: string) => mes.format(new Date(`${f}T12:00:00Z`)),
      turno: (x: Turno) => `${dia(x.fecha)}, ${comoHora(x.hora)}`,
      turnoCorto: (x?: Turno) => (x ? `${corto(x.fecha)}, ${comoHora(x.hora)}` : ""),
      detalle: (f: Ficha) => (f.bebe ? `${f.bebe.nombre}, ${edad(f.bebe.nacio)}` : f.detalle),
    };
  }, [t, idioma, cuantos, hoy]);
}
