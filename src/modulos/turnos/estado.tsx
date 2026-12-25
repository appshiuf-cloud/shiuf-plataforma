"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { crearAlmacen } from "@/base/almacen.ts";
import { useSesion } from "@/base/sesion.tsx";
import { FICHAS, OFICIOS, TURNOS } from "./ejemplo.ts";
import { HOY, enOrden } from "./logica.ts";
import type { Ficha, Oficio, Turno } from "./tipos.ts";

type Nuevo = Pick<Turno, "fichaId" | "dia" | "hora" | "dura" | "motivo" | "lugar" | "estado">;
type Turnos = {
  oficio: Oficio;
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
  reservar: (ficha: Pick<Ficha, "nombre" | "telefono"> & { cuenta: string }, turno: Omit<Nuevo, "fichaId" | "estado">) => void;
};

const almacen = { turnos: crearAlmacen("turnos", TURNOS), fichas: crearAlmacen("fichas", FICHAS) };
const Contexto = createContext<Turnos | null>(null);
const nuevoId = () => Math.random().toString(36).slice(2, 9);

export function ProveedorTurnos({ children }: { children: ReactNode }) {
  const { empresa } = useSesion();
  const [todos, setTurnos] = almacen.turnos.useValor();
  const [todas, setFichas] = almacen.fichas.useValor();

  const valor = useMemo<Turnos>(() => {
    const empresaId = empresa.id;
    const turnos = enOrden(todos.filter((t) => t.empresaId === empresaId));
    const fichas = todas.filter((f) => f.empresaId === empresaId);
    const dar = (nuevo: Nuevo) => setTurnos((l) => [...l, { ...nuevo, id: nuevoId(), empresaId }]);
    return {
      oficio: OFICIOS.find((o) => o.empresaId === empresaId) ?? { ...OFICIOS[1], empresaId, que: "" },
      turnos,
      fichas,
      deHoy: turnos.filter((t) => t.dia === HOY && t.estado !== "pedido"),
      pedidos: turnos.filter((t) => t.estado === "pedido"),
      sinFirmar: fichas.filter((f) => !f.firmo),
      fichaDe: (id) => fichas.find((f) => f.id === id),
      dar,
      cambiar: (id, cambios) => setTurnos((l) => l.map((t) => (t.id === id ? { ...t, ...cambios } : t))),
      cancelar: (id) => setTurnos((l) => l.filter((t) => t.id !== id)),
      reservar: ({ nombre, telefono, cuenta }, turno) => {
        const id = nuevoId();
        setFichas((l) => [...l, { id, empresaId, nombre, telefono, detalle: "Primera vez", firmo: "Recién", tener: cuenta ? [{ texto: cuenta, detalle: "Lo contó al sacar el turno" }] : [], notas: [] }]);
        dar({ ...turno, fichaId: id, estado: "pedido" });
      },
    };
  }, [todos, todas, empresa.id, setTurnos, setFichas]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useTurnos(): Turnos {
  const estado = useContext(Contexto);
  if (!estado) throw new Error("useTurnos se usa dentro de ProveedorTurnos");
  return estado;
}
