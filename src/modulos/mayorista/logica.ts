import type { Tono } from "../../base/diseno/piezas.tsx";
import type { Cliente, EstadoPedido, Pedido, Producto, Renglon } from "./tipos.ts";

export const ESTADOS: Record<EstadoPedido, { nombre: string; tono: Tono; siguiente?: EstadoPedido; accion?: string }> = {
  nuevo: { nombre: "Nuevo", tono: "espera", siguiente: "confirmado", accion: "Confirmar pedido" },
  confirmado: { nombre: "Confirmado", tono: "curso", siguiente: "preparado", accion: "Marcar como preparado" },
  preparado: { nombre: "Preparado", tono: "curso", siguiente: "entregado", accion: "Marcar como entregado" },
  entregado: { nombre: "Entregado", tono: "bien" },
  cancelado: { nombre: "Cancelado", tono: "neutro" },
};

export const CAMINO: EstadoPedido[] = ["nuevo", "confirmado", "preparado", "entregado"];

/** Única cuenta del total de un pedido. No sumar a mano en otro lado. */
export function totales(renglones: Renglon[], descuento: number, envio = 0) {
  const subtotal = renglones.reduce((suma, r) => suma + r.precio * r.cantidad, 0);
  const rebaja = Math.round((subtotal * descuento) / 100);
  return { subtotal, rebaja, envio, total: subtotal - rebaja + envio };
}

export const totalDe = (p: Pedido) => totales(p.renglones, p.descuento, p.envio).total;

/** Precio mayorista en pesos. Los productos en dólares pasan por la cotización de la empresa. */
export function enPesos(producto: Pick<Producto, "precio" | "moneda">, dolar: number): number {
  return producto.moneda === "USD" ? Math.round(producto.precio * dolar) : producto.precio;
}

/** Ganancia sobre el precio, en %. null si no hay costo o precio cargado. */
export function margen(precio: number, costo: number): number | null {
  return precio > 0 && costo > 0 ? Math.round(((precio - costo) / precio) * 100) : null;
}

/** La compra mínima se compara con el total ya rebajado, que es lo que paga el cliente. */
export function faltaParaElMinimo(total: number, minimo: number): number {
  return Math.max(0, minimo - total);
}

export const disponible = (p: Producto) => p.stock === null || p.stock > 0;
export const quedaPoco = (p: Producto) => p.stock !== null && p.stock > 0 && p.stock <= p.avisoStock;
export const enLaLista = (p: Producto) => p.canales.includes("mayorista") && p.precio > 0;

/** Lo que conviene completar antes de vender un producto. */
export function leFalta(p: Producto): ("foto" | "precio" | "codigo" | "medidas")[] {
  return [
    ...(p.fotos.length ? [] : ["foto" as const]),
    ...(p.precio ? [] : ["precio" as const]),
    ...(p.codigo ? [] : ["codigo" as const]),
    ...(p.peso && p.largo && p.ancho && p.alto ? [] : ["medidas" as const]),
  ];
}

/** Deja la cantidad entre 0 y lo que hay. */
export function cantidadPosible(producto: Producto, pedida: number): number {
  return Math.min(Math.max(0, Math.floor(pedida) || 0), producto.stock ?? 9999);
}

/** Sube o baja un precio y lo redondea para que no queden centavos ni puntas raras. */
export function ajustarPrecio(precio: number, porcentaje: number, redondeo: number): number {
  return Math.max(0, Math.round((precio * (1 + porcentaje / 100)) / redondeo) * redondeo);
}

/** Cuenta el cambio de stock de un pedido: -1 al crearlo, 1 al cancelarlo. Los que no controlan stock no cambian. */
export function moverPorPedido(productos: Producto[], renglones: Renglon[], signo: 1 | -1): Producto[] {
  return productos.map((p) => {
    const r = renglones.find((x) => x.productoId === p.id);
    return r && p.stock !== null ? { ...p, stock: Math.max(0, p.stock + signo * r.cantidad) } : p;
  });
}

/** Suma una lectura al control del pedido. Avisa si el producto no va o si ya estaba completo. */
export function controlar(pedido: Pedido, productoId: string): { resultado: "bien" | "sobra" | "ajeno"; controlado: Record<string, number>; completo: boolean } {
  const renglon = pedido.renglones.find((r) => r.productoId === productoId);
  const van = pedido.controlado[productoId] ?? 0;
  const resultado = !renglon ? "ajeno" : van >= renglon.cantidad ? "sobra" : "bien";
  const controlado = resultado === "bien" ? { ...pedido.controlado, [productoId]: van + 1 } : pedido.controlado;
  return { resultado, controlado, completo: pedido.renglones.every((r) => (controlado[r.productoId] ?? 0) >= r.cantidad) };
}

export function deEmpresa<T extends { empresaId: string }>(lista: T[], empresaId: string): T[] {
  return lista.filter((x) => x.empresaId === empresaId);
}

/** Se debe lo que ya se entregó y no se cobró. */
export function deudaDe(pedidos: Pedido[]): number {
  return pedidos.filter((p) => p.estado === "entregado" && !p.pagado).reduce((suma, p) => suma + totalDe(p), 0);
}

/** Lo más pedido, sin contar lo cancelado. */
export function masPedidos(pedidos: Pedido[], cuantos = 5): { productoId: string; nombre: string; cantidad: number }[] {
  const suma = new Map<string, { productoId: string; nombre: string; cantidad: number }>();
  for (const r of pedidos.filter((p) => p.estado !== "cancelado").flatMap((p) => p.renglones)) {
    const antes = suma.get(r.productoId);
    suma.set(r.productoId, { productoId: r.productoId, nombre: r.nombre, cantidad: (antes?.cantidad ?? 0) + r.cantidad });
  }
  return [...suma.values()].sort((a, b) => b.cantidad - a.cantidad).slice(0, cuantos);
}

export const productoVacio = (empresaId: string): Producto => ({
  id: "", empresaId, nombre: "", sku: "", codigo: "", marca: "", rubro: "", presentacion: "", descripcion: "", fotos: [],
  precio: 0, moneda: "ARS", precioPublico: 0, costo: 0, stock: 0, avisoStock: 5, canales: ["mayorista"], destacado: false, nuevo: true,
  peso: 0, largo: 0, ancho: 0, alto: 0, envase: "caja", tinte: "#6b7386",
});

export const clienteVacio = (empresaId: string): Cliente => ({
  id: "", empresaId, nombre: "", contacto: "", mail: "", telefono: "", cuit: "", direccion: "", localidad: "", descuento: 0, aprobado: true, nota: "",
});
