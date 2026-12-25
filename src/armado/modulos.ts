import type { Modulo } from "@/base/modulos.ts";
import type { Empresa } from "@/base/tipos.ts";
import { mayorista } from "@/modulos/mayorista/modulo.ts";
import { precios } from "@/modulos/precios/modulo.ts";
import { turnos } from "@/modulos/turnos/modulo.ts";

/** Para sumar un módulo: su carpeta en src/modulos, su línea acá y su proveedor en proveedores.tsx. */
export const MODULOS: Modulo[] = [mayorista, precios, turnos];

export function modulosDe(empresa: Empresa): Modulo[] {
  return MODULOS.filter((m) => empresa.modulos.includes(m.id));
}
