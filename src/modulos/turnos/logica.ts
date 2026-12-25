import type { NombreIcono } from "@/base/diseno/icono.tsx";
import type { Lugar, Turno } from "./tipos.ts";

export const DIAS = [
  { corto: "Lun", nombre: "Lunes", fecha: 21 },
  { corto: "Mar", nombre: "Martes", fecha: 22 },
  { corto: "Mié", nombre: "Miércoles", fecha: 23 },
  { corto: "Jue", nombre: "Jueves", fecha: 24 },
  { corto: "Vie", nombre: "Viernes", fecha: 25, feriado: true },
  { corto: "Sáb", nombre: "Sábado", fecha: 26 },
] as const;

/** La muestra está parada en el jueves 24 de diciembre. */
export const HOY = 3;
export const ABRE = 9;
export const CIERRA = 17;

export const LUGARES: Record<Lugar, { nombre: string; icono: NombreIcono }> = {
  consultorio: { nombre: "En persona", icono: "tienda" },
  video: { nombre: "Por videollamada", icono: "camara" },
  domicilio: { nombre: "A domicilio", icono: "inicio" },
};

export const comoHora = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

type Tramo = Pick<Turno, "dia" | "hora" | "dura">;
export const sePisan = (a: Tramo, b: Tramo) => a.dia === b.dia && a.hora < b.hora + b.dura && b.hora < a.hora + a.dura;

/** Horarios donde entra un turno de esa duración, cada media hora, sin pisar otro ni pasarse del cierre. */
export function libres(turnos: Tramo[], dia: number, dura: number): number[] {
  const d = DIAS[dia];
  if (!d || "feriado" in d) return [];
  const horas = Array.from({ length: (CIERRA - ABRE) * 2 }, (_, i) => ABRE + i / 2);
  return horas.filter((hora) => hora + dura <= CIERRA && !turnos.some((t) => sePisan(t, { dia, hora, dura })));
}

export const enOrden = (turnos: Turno[]) => [...turnos].sort((a, b) => a.dia - b.dia || a.hora - b.hora);

/** El próximo turno de una ficha desde hoy, y el último que ya se atendió. */
export function turnosDe(turnos: Turno[], fichaId: string) {
  const suyos = enOrden(turnos.filter((t) => t.fichaId === fichaId));
  return { proximo: suyos.find((t) => t.dia >= HOY && t.estado !== "atendido"), ultimo: suyos.filter((t) => t.estado === "atendido").at(-1) };
}
