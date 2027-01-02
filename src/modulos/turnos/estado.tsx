"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { crearAlmacen } from "@/base/almacen.ts";
import { useSesion } from "@/base/sesion.tsx";
import { FICHAS, OFICIOS, TURNOS } from "./ejemplo.ts";
import { ahora, conPunto, diaDeSemana, enOrden, sumarDias } from "./logica.ts";
import type { Ficha, Nota, Oficio, Turno } from "./tipos.ts";

type Nuevo = Pick<Turno, "fichaId" | "fecha" | "hora" | "dura" | "motivo" | "lugar" | "estado" | "precio">;
export type Alta = { nombre: string; telefono: string; cuenta: string; firma: string; bebe?: Ficha["bebe"]; peso?: number };
type Turnos = {
  /** Un domingo, la muestra arranca el lunes. */
  hoy: string;
  oficio: Oficio;
  ajustarOficio: (cambios: Partial<Oficio>) => void;
  turnos: Turno[];
  deHoy: Turno[];
  pedidos: Turno[];
  fichas: Ficha[];
  sinFirmar: Ficha[];
  fichaDe: (id: string) => Ficha | undefined;
  dar: (nuevo: Nuevo) => void;
  cambiar: (id: string, cambios: Partial<Turno>) => void;
  cancelar: (id: string) => void;
  /** Alta desde la página: crea la ficha firmada y deja el turno pedido. */
  reservar: (alta: Alta, turno: Omit<Nuevo, "fichaId" | "estado">) => void;
  anotarPeso: (fichaId: string, fecha: string, valor: number) => void;
  /** Cierra la consulta: deja la nota, el peso si se tomó y el turno como atendido. */
  cerrar: (turno: Turno, nota: Nota, mas: { peso?: number; pagado: boolean }) => void;
};

const almacen = { turnos: crearAlmacen("turnos-2", TURNOS), fichas: crearAlmacen("fichas-2", FICHAS), oficios: crearAlmacen("oficios", OFICIOS) };
const Contexto = createContext<Turnos | null>(null);
const nuevoId = () => Math.random().toString(36).slice(2, 9);
const conPeso = (f: Ficha, fecha: string, valor: number): Ficha => ({ ...f, medida: { nombre: "Peso", unidad: "g", puntos: conPunto(f.medida?.puntos ?? [], { fecha, valor }) } });

export function ProveedorTurnos({ children }: { children: ReactNode }) {
  const { empresa } = useSesion();
  const [todos, setTurnos] = almacen.turnos.useValor();
  const [todas, setFichas] = almacen.fichas.useValor();
  const [oficios, setOficios] = almacen.oficios.useValor();

  const valor = useMemo<Turnos>(() => {
    const empresaId = empresa.id;
    const real = ahora().fecha;
    const hoy = diaDeSemana(real) === 0 ? sumarDias(real, 1) : real;
    const turnos = enOrden(todos.filter((t) => t.empresaId === empresaId));
    const fichas = todas.filter((f) => f.empresaId === empresaId);
    const oficio = oficios.find((o) => o.empresaId === empresaId) ?? { ...OFICIOS[1], empresaId, que: "" };
    const dar = (nuevo: Nuevo) => setTurnos((l) => [...l, { ...nuevo, id: nuevoId(), empresaId }]);
    const cambiar = (id: string, cambios: Partial<Turno>) => setTurnos((l) => l.map((t) => (t.id === id ? { ...t, ...cambios } : t)));
    const enFicha = (id: string, hacer: (f: Ficha) => Ficha) => setFichas((l) => l.map((f) => (f.id === id ? hacer(f) : f)));
    return {
      hoy,
      oficio,
      ajustarOficio: (cambios) => setOficios((l) => [...l.filter((o) => o.empresaId !== empresaId), { ...oficio, ...cambios }]),
      turnos,
      fichas,
      deHoy: turnos.filter((t) => t.fecha === hoy && t.estado !== "pedido"),
      pedidos: turnos.filter((t) => t.estado === "pedido"),
      sinFirmar: fichas.filter((f) => !f.firmo),
      fichaDe: (id) => fichas.find((f) => f.id === id),
      dar,
      cambiar,
      cancelar: (id) => setTurnos((l) => l.filter((t) => t.id !== id)),
      reservar: ({ nombre, telefono, cuenta, firma, bebe, peso }, turno) => {
        const id = nuevoId();
        const ficha: Ficha = { id, empresaId, nombre, telefono, detalle: bebe ? "" : "Primera vez", bebe, firmo: "Recién", firma, tener: cuenta ? [{ texto: cuenta, detalle: "Lo contó al sacar el turno" }] : [], notas: [] };
        setFichas((l) => [...l, bebe && peso ? conPeso(ficha, bebe.nacio, peso) : ficha]);
        dar({ ...turno, fichaId: id, estado: "pedido" });
      },
      anotarPeso: (id, fecha, peso) => enFicha(id, (f) => conPeso(f, fecha, peso)),
      cerrar: (turno, nota, { peso, pagado }) => {
        enFicha(turno.fichaId, (f) => { const con = { ...f, notas: [nota, ...f.notas] }; return peso ? conPeso(con, nota.fecha, peso) : con; });
        cambiar(turno.id, { estado: "atendido", pagado });
      },
    };
  }, [todos, todas, oficios, empresa.id, setTurnos, setFichas, setOficios]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useTurnos(): Turnos {
  const estado = useContext(Contexto);
  if (!estado) throw new Error("useTurnos se usa dentro de ProveedorTurnos");
  return estado;
}
