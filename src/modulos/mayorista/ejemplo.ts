import type { Cliente, Envase, Pedido, Producto } from "./tipos.ts";

const p = (id: string, nombre: string, presentacion: string, rubro: string, precio: number, stock: number | null, envase: Envase, tinte: string, visible = true): Producto => ({
  id, empresaId: "anden", nombre, presentacion, rubro, precio, stock, visible, envase, tinte,
});

export const PRODUCTOS: Producto[] = [
  p("yerba", "Yerba mate con palo", "10 × 1 kg", "Infusiones", 38500, 64, "bolsa", "#3f7d4a"),
  p("cafe", "Café molido", "12 × 500 g", "Infusiones", 79200, 18, "bolsa", "#6b4430"),
  p("te", "Té negro en hebras", "20 × 100 g", "Infusiones", 41800, 0, "lata", "#8c3b2e"),
  p("oliva", "Aceite de oliva", "6 × 500 ml", "Aceites", 61500, 22, "botella", "#8a8a2b"),
  p("girasol", "Aceite de girasol", "4 × 5 l", "Aceites", 52400, null, "bidon", "#d6a021"),
  p("arroz", "Arroz yamaní", "10 × 1 kg", "Almacén", 24900, 40, "bolsa", "#b98a4e"),
  p("lentejas", "Lentejas", "12 × 500 g", "Almacén", 19800, 55, "caja", "#9c6a3c"),
  p("garbanzos", "Garbanzos en lata", "24 × 350 g", "Almacén", 31200, 6, "lata", "#c98f3a"),
  p("harina", "Harina integral", "10 × 1 kg", "Almacén", 12700, 90, "bolsa", "#a9835a"),
  p("miel", "Miel pura", "12 × 500 g", "Dulces", 58900, 14, "frasco", "#d98c1f"),
  p("dulce", "Dulce de leche", "12 × 400 g", "Dulces", 33600, 31, "frasco", "#a5622d"),
  p("frutilla", "Mermelada de frutilla", "12 × 390 g", "Dulces", 29400, 27, "frasco", "#c2363f", false),
  { ...p("tornillos", "Tornillos autoperforantes", "Caja × 500", "Fijaciones", 18900, 120, "caja", "#5f6b78"), empresaId: "ombu" },
  { ...p("pintura", "Látex interior", "20 l", "Pinturas", 74500, 9, "bidon", "#3a6ea5"), empresaId: "ombu" },
  { ...p("sellador", "Sellador acrílico", "12 × 280 ml", "Pinturas", 36200, 15, "botella", "#7a7f88"), empresaId: "ombu" },
];

const c = (id: string, nombre: string, contacto: string, localidad: string, descuento: number, aprobado = true, empresaId = "anden"): Cliente => ({
  id, empresaId, nombre, contacto, localidad, descuento, aprobado,
});

export const CLIENTES: Cliente[] = [
  c("c1", "Almacén La Esquina", "Norma Duarte", "Lanús", 10),
  c("c2", "Dietética Brote", "Julián Rey", "Caballito", 5),
  c("c3", "Autoservicio El Trébol", "Carla Montes", "Morón", 15),
  c("c4", "Kiosco 24", "Diego Funes", "Avellaneda", 0),
  c("c5", "Mercadito del Sur", "Paula Ríos", "Quilmes", 0, false),
  c("c6", "Corralón Tres Hermanos", "Hugo Vera", "Pilar", 8, true, "ombu"),
];

const r = (productoId: string, cantidad: number) => {
  const producto = PRODUCTOS.find((x) => x.id === productoId)!;
  return { productoId, nombre: `${producto.nombre}, ${producto.presentacion}`, precio: producto.precio, cantidad };
};

const ped = (codigo: string, clienteId: string, cuando: string, estado: Pedido["estado"], pagado: boolean, entrega: string, renglones: Pedido["renglones"], empresaId = "anden"): Pedido => ({
  codigo, empresaId, clienteId, cuando, estado, pagado, entrega, renglones,
  descuento: CLIENTES.find((x) => x.id === clienteId)!.descuento,
});

export const PEDIDOS: Pedido[] = [
  ped("1048", "c1", "Hoy, 9:12", "nuevo", false, "Reparto propio", [r("yerba", 4), r("arroz", 2), r("dulce", 2)]),
  ped("1047", "c3", "Hoy, 8:40", "nuevo", false, "Reparto propio", [r("girasol", 6), r("harina", 10), r("lentejas", 5)]),
  ped("1046", "c2", "Ayer, 18:05", "confirmado", true, "Retiro en depósito", [r("miel", 2), r("oliva", 2)]),
  ped("1045", "c1", "Ayer, 11:30", "preparado", true, "Reparto propio", [r("cafe", 2), r("yerba", 3)]),
  ped("1044", "c4", "Lunes, 16:20", "entregado", false, "Retiro en depósito", [r("garbanzos", 5), r("te", 1)]),
  ped("1043", "c3", "Lunes, 10:02", "entregado", true, "Reparto propio", [r("yerba", 8), r("girasol", 4)]),
  ped("1042", "c2", "Viernes, 15:44", "cancelado", false, "Retiro en depósito", [r("te", 4)]),
  ped("201", "c6", "Hoy, 10:20", "nuevo", false, "Retiro en local", [r("tornillos", 3), r("pintura", 2)], "ombu"),
];

/** Ventas confirmadas de los últimos siete días, en miles de pesos. */
export const VENTAS_SEMANA = [
  { dia: "Mié", monto: 412 }, { dia: "Jue", monto: 385 }, { dia: "Vie", monto: 640 }, { dia: "Sáb", monto: 298 },
  { dia: "Dom", monto: 0 }, { dia: "Lun", monto: 725 }, { dia: "Mar", monto: 531 },
];
