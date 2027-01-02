import type { NombreIcono } from "@/base/diseno/icono.tsx";
import type { Lugar, Oficio, Punto, Turno } from "./tipos.ts";

export const SEMANA = [
  { corto: "Dom", nombre: "Domingo" },
  { corto: "Lun", nombre: "Lunes" },
  { corto: "Mar", nombre: "Martes" },
  { corto: "Mié", nombre: "Miércoles" },
  { corto: "Jue", nombre: "Jueves" },
  { corto: "Vie", nombre: "Viernes" },
  { corto: "Sáb", nombre: "Sábado" },
] as const;

export const LUGARES: Record<Lugar, { nombre: string; icono: NombreIcono }> = {
  consultorio: { nombre: "En persona", icono: "tienda" },
  video: { nombre: "Por videollamada", icono: "camara" },
  domicilio: { nombre: "A domicilio", icono: "inicio" },
};

/* Las fechas viajan como "2027-01-04" y se cuentan al mediodía de Greenwich: así ningún huso ni cambio de hora corre el día. */
const aFecha = (iso: string) => new Date(`${iso}T12:00:00Z`);
export const aTexto = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const sumarDias = (iso: string, n: number) => new Date(aFecha(iso).getTime() + n * 86_400_000).toISOString().slice(0, 10);
export const diasEntre = (a: string, b: string) => Math.round((aFecha(b).getTime() - aFecha(a).getTime()) / 86_400_000);
export const diaDeSemana = (iso: string) => aFecha(iso).getUTCDay();
export const numeroDe = (iso: string) => aFecha(iso).getUTCDate();
export const mesDe = (iso: string) => aFecha(iso).getUTCMonth();

export function ahora(): { fecha: string; hora: number } {
  const d = new Date();
  return { fecha: aTexto(d), hora: d.getHours() + d.getMinutes() / 60 };
}

/** De lunes a sábado. Un domingo ya muestra la semana que empieza. */
export function semanaDe(iso: string): string[] {
  const dia = diaDeSemana(iso);
  const lunes = sumarDias(iso, dia === 0 ? 1 : 1 - dia);
  return Array.from({ length: 6 }, (_, i) => sumarDias(lunes, i));
}

export const comoHora = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

type Tramo = Pick<Turno, "fecha" | "hora" | "dura">;
type Horario = Pick<Oficio, "dias" | "desde" | "hasta">;
export const sePisan = (a: Tramo, b: Tramo) => a.fecha === b.fecha && a.hora < b.hora + b.dura && b.hora < a.hora + a.dura;

/** Horarios donde entra un turno de esa duración, cada media hora: sin pisar otro, sin pasarse del cierre y sin ofrecer lo que ya pasó. */
export function libres(turnos: Tramo[], horario: Horario, fecha: string, dura: number, ya?: { fecha: string; hora: number }): number[] {
  if (!horario.dias.includes(diaDeSemana(fecha)) || (ya && fecha < ya.fecha)) return [];
  const horas = Array.from({ length: Math.max(0, (horario.hasta - horario.desde) * 2) }, (_, i) => horario.desde + i / 2);
  return horas.filter((hora) => hora + dura <= horario.hasta && !(ya?.fecha === fecha && hora <= ya.hora) && !turnos.some((t) => sePisan(t, { fecha, hora, dura })));
}

/** Los próximos días con lugar, desde hoy. */
export function diasConLugar(turnos: Tramo[], horario: Horario, dura: number, ya: { fecha: string; hora: number }, cuantos = 6): string[] {
  return Array.from({ length: 28 }, (_, i) => sumarDias(ya.fecha, i)).filter((f) => libres(turnos, horario, f, dura, ya).length).slice(0, cuantos);
}

export const enOrden = (turnos: Turno[]) => [...turnos].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora - b.hora);

/** El próximo turno de una ficha desde hoy, y el último que ya se atendió. */
export function turnosDe(turnos: Turno[], fichaId: string, hoy: string) {
  const suyos = enOrden(turnos.filter((t) => t.fichaId === fichaId));
  return { proximo: suyos.find((t) => t.fecha >= hoy && t.estado !== "atendido"), ultimo: suyos.filter((t) => t.estado === "atendido").at(-1) };
}

export type Edad = { n: number; de: "dias" | "semanas" | "meses" | "falta" };
/** Como se cuenta la edad de un bebé: días hasta las dos semanas, semanas hasta los tres meses, después meses. */
export function edadDe(nacio: string, hoy: string): Edad {
  const dias = diasEntre(nacio, hoy);
  if (dias < 0) return { n: 40 + Math.floor(dias / 7), de: "falta" };
  if (dias < 14) return { n: dias, de: "dias" };
  if (dias < 92) return { n: Math.floor(dias / 7), de: "semanas" };
  const [a, b] = [aFecha(nacio), aFecha(hoy)];
  const meses = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth() - (b.getUTCDate() < a.getUTCDate() ? 1 : 0);
  return { n: meses, de: "meses" };
}

/** Cuánto cambió desde la medida anterior. Solo la cuenta: si está bien o mal lo dice quien atiende. */
export function ritmoDe(puntos: Punto[]) {
  const [antes, ultimo] = puntos.slice(-2);
  if (!ultimo) return undefined;
  const dias = diasEntre(antes.fecha, ultimo.fecha);
  return { cambio: ultimo.valor - antes.valor, dias, porDia: dias > 0 ? Math.round((ultimo.valor - antes.valor) / dias) : 0, desde: antes.fecha };
}

/** Suma una medida en su lugar. Si ya había una de ese día, la corrige. */
export const conPunto = (puntos: Punto[], nuevo: Punto) => [...puntos.filter((p) => p.fecha !== nuevo.fecha), nuevo].sort((a, b) => a.fecha.localeCompare(b.fecha));

/** Abre WhatsApp con el mensaje escrito. Quien atiende lo lee y lo manda. Con un teléfono de ejemplo, deja elegir a quién. */
export function enlaceWhatsapp(telefono: string, texto: string) {
  const local = telefono.replace(/\D/g, "").replace(/^(54)?9?0?/, "");
  const numero = local.length === 10 && !local.includes("5555") ? `549${local}` : "";
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

/** Enlace para sumar el turno a Google Calendar, en hora de Argentina. */
export function enlaceCalendario(turno: Tramo, titulo: string, detalle: string) {
  const sello = (h: number) => `${turno.fecha.replaceAll("-", "")}T${comoHora(h).replace(":", "").padStart(4, "0")}00`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(titulo)}&details=${encodeURIComponent(detalle)}&dates=${sello(turno.hora)}/${sello(turno.hora + turno.dura)}&ctz=America/Argentina/Buenos_Aires`;
}

/** Lo cobrado y lo que falta cobrar de lo ya atendido. */
export function cobros(turnos: Turno[]) {
  const suma = (l: Turno[]) => l.reduce((s, t) => s + t.precio, 0);
  const atendidos = turnos.filter((t) => t.estado === "atendido");
  return { cobrado: suma(turnos.filter((t) => t.pagado)), falta: suma(atendidos.filter((t) => !t.pagado)), deben: atendidos.filter((t) => !t.pagado) };
}

