import type { ProductoVigilado, Publicacion, Vendedor } from "./tipos.ts";

const empresaId = "anden";

/** Vendedores, productos y precios inventados. No salen de Mercado Libre. */
export const VENDEDORES: Vendedor[] = [
  { id: "v1", empresaId, nombre: "Despensa Norte", localidad: "San Isidro" },
  { id: "v2", empresaId, nombre: "Todo Almacén", localidad: "Rosario" },
  { id: "v3", empresaId, nombre: "Mate y Compañía", localidad: "Córdoba" },
  { id: "v4", empresaId, nombre: "La Góndola", localidad: "La Plata" },
];

export const PRODUCTOS: ProductoVigilado[] = [
  { id: "yerba", empresaId, nombre: "Yerba mate con palo, 1 kg", minimo: 5400 },
  { id: "oliva", empresaId, nombre: "Aceite de oliva, 500 ml", minimo: 14200 },
  { id: "miel", empresaId, nombre: "Miel pura, 500 g", minimo: 6900 },
  { id: "cafe", empresaId, nombre: "Café molido, 500 g", minimo: 9300 },
];

const x = (id: string, productoId: string, vendedorId: string, cuotas: string, desde: string, historia: number[], avisada = false): Publicacion => ({
  id, empresaId, productoId, vendedorId, cuotas, desde, historia, avisada, precio: historia[historia.length - 1],
});

export const PUBLICACIONES: Publicacion[] = [
  x("a1", "yerba", "v1", "Sin cuotas", "Hoy", [5500, 5500, 5450, 5450, 5400, 5400, 4590]),
  x("a2", "yerba", "v2", "3 cuotas", "Hace 3 días", [5600, 5600, 5600, 5600, 5050, 5050, 5050], true),
  x("a3", "yerba", "v3", "Sin cuotas", "Hace un mes", [5800, 5800, 5800, 5790, 5790, 5790, 5790]),
  x("a4", "yerba", "v4", "Sin cuotas", "Hace 2 meses", [5400, 5400, 5400, 5400, 5400, 5400, 5400]),
  x("a5", "oliva", "v1", "6 cuotas", "Ayer", [14900, 14900, 14500, 14500, 14200, 12650, 12650]),
  x("a6", "oliva", "v2", "3 cuotas", "Hace una semana", [15200, 15200, 15200, 15100, 15100, 15100, 15100]),
  x("a7", "oliva", "v4", "Sin cuotas", "Hoy", [14300, 14300, 14300, 14300, 14250, 14250, 14080]),
  x("a8", "miel", "v3", "Sin cuotas", "Hace 5 días", [7100, 7100, 6400, 6400, 6400, 6400, 6400], true),
  x("a9", "miel", "v1", "Sin cuotas", "Hace un mes", [7250, 7250, 7250, 7250, 7200, 7200, 7200]),
  x("a10", "cafe", "v2", "6 cuotas", "Hoy", [9800, 9800, 9800, 9600, 9600, 9400, 8740]),
  x("a11", "cafe", "v3", "3 cuotas", "Hace 2 semanas", [9900, 9900, 9900, 9900, 9900, 9900, 9900]),
];

/** Publicaciones por debajo del mínimo en los últimos siete días. */
export const ALERTAS_SEMANA = [
  { dia: "Mié", cantidad: 1 }, { dia: "Jue", cantidad: 1 }, { dia: "Vie", cantidad: 2 }, { dia: "Sáb", cantidad: 2 },
  { dia: "Dom", cantidad: 3 }, { dia: "Lun", cantidad: 4 }, { dia: "Hoy", cantidad: 5 },
];
