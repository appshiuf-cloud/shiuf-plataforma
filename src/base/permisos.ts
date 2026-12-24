import type { Rol } from "./tipos.ts";

export type Accion = "configurar" | "equipo" | "productos" | "clientes" | "pedidos" | "alertas";

const PERMISOS: Record<Rol, readonly Accion[]> = {
  duenio: ["configurar", "equipo", "productos", "clientes", "pedidos", "alertas"],
  encargado: ["productos", "clientes", "pedidos", "alertas"],
  vendedor: ["pedidos"],
};

export const ROLES: Record<Rol, { nombre: string; detalle: string }> = {
  duenio: { nombre: "Dueño", detalle: "Ve y cambia todo, incluso el equipo y los ajustes." },
  encargado: { nombre: "Encargado", detalle: "Maneja productos, clientes, pedidos y alertas." },
  vendedor: { nombre: "Vendedor", detalle: "Carga y sigue pedidos. No cambia precios." },
};

export function puede(rol: Rol, accion: Accion): boolean {
  return PERMISOS[rol].includes(accion);
}
