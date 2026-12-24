import { useSyncExternalStore } from "react";
import { PREFIJO } from "./tema-inicial.ts";

const todos = new Set<() => void>();

/**
 * Paso 1: los datos viven en el navegador, para que la muestra no se pierda al recargar.
 * En el paso 2 esto se reemplaza por la base; las pantallas no cambian.
 */
export function crearAlmacen<T>(clave: string, inicial: T) {
  let valor = inicial;
  let leido = false;
  const oyentes = new Set<() => void>();
  const avisar = () => oyentes.forEach((f) => f());

  function leer(): T {
    if (!leido) {
      leido = true;
      try {
        const guardado = localStorage.getItem(PREFIJO + clave);
        if (guardado) valor = JSON.parse(guardado) as T;
      } catch { /* Sin permiso para guardar: sigue en memoria. */ }
    }
    return valor;
  }

  function poner(cambio: T | ((antes: T) => T)) {
    const antes = leer();
    valor = typeof cambio === "function" ? (cambio as (a: T) => T)(antes) : cambio;
    try {
      localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
    } catch { /* Lleno o bloqueado: queda en memoria. */ }
    avisar();
  }

  todos.add(() => {
    try { localStorage.removeItem(PREFIJO + clave); } catch { /* nada que borrar */ }
    valor = inicial;
    avisar();
  });

  const escuchar = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f); }; };
  return { useValor: () => [useSyncExternalStore(escuchar, leer, () => inicial), poner] as const, leer, poner };
}

export const volverAEmpezar = () => todos.forEach((borrar) => borrar());
