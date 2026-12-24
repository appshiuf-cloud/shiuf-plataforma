import type { EstadoPedido, Pedido, Producto, Renglon } from "./tipos.ts";
import type { Tono } from "../../base/diseno/piezas.tsx";

export const ESTADOS: Record<EstadoPedido, { nombre: string; tono: Tono; siguiente?: EstadoPedido; accion?: string }> = {
  nuevo: { nombre: "Nuevo", tono: "espera", siguiente: "confirmado", accion: "Confirmar pedido" },
  confirmado: { nombre: "Confirmado", tono: "curso", siguiente: "preparado", accion: "Marcar como preparado" },
  preparado: { nombre: "Preparado", tono: "curso", siguiente: "entregado", accion: "Marcar como entregado" },
  entregado: { nombre: "Entregado", tono: "bien" },
  cancelado: { nombre: "Cancelado", tono: "neutro" },
};

export const CAMINO: EstadoPedido[] = ["nuevo", "confirmado", "preparado", "entregado"];

/** Única cuenta del total de un pedido. No sumar a mano en otro lado. */
export function totales(renglones: Renglon[], descuento: number) {
  const subtotal = renglones.reduce((suma, r) => suma + r.precio * r.cantidad, 0);
  const rebaja = Math.round((subtotal * descuento) / 100);
  return { subtotal, rebaja, total: subtotal - rebaja };
}

/** La compra mínima se compara con el total ya rebajado, que es lo que paga el cliente. */
export function faltaParaElMinimo(total: number, minimo: number): number {
  return Math.max(0, minimo - total);
}

export function disponible(producto: Producto): boolean {
  return producto.stock === null || producto.stock > 0;
}

/** Deja la cantidad entre 0 y lo que hay. */
export function cantidadPosible(producto: Producto, pedida: number): number {
  const tope = producto.stock ?? 9999;
  return Math.min(Math.max(0, Math.floor(pedida) || 0), tope);
}

export function deEmpresa<T extends { empresaId: string }>(lista: T[], empresaId: string): T[] {
  return lista.filter((x) => x.empresaId === empresaId);
}

/** Se debe lo que ya se entregó y no se cobró. */
export function deudaDe(pedidos: Pedido[]): number {
  return pedidos.filter((p) => p.estado === "entregado" && !p.pagado).reduce((suma, p) => suma + totales(p.renglones, p.descuento).total, 0);
}
