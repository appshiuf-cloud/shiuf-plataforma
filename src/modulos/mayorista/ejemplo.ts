import { codigoPropio } from "./codigos.ts";
import { productoVacio } from "./logica.ts";
import type { Cliente, Envase, Movimiento, Pedido, Producto } from "./tipos.ts";

/** Productos, clientes y ventas inventados. Los códigos de barras son de uso interno: no son de ninguna marca. */
let cuenta = 100;
const p = (id: string, nombre: string, presentacion: string, rubro: string, precio: number, stock: number | null, envase: Envase, tinte: string, mas: Partial<Producto> = {}): Producto => {
  cuenta += 1;
  return {
    ...productoVacio("anden"),
    id, nombre, presentacion, rubro, precio, stock, envase, tinte,
    sku: `AND-${cuenta}`,
    codigo: codigoPropio(cuenta),
    marca: "Andén",
    fotos: [],
    precioPublico: Math.round((precio * 1.45) / 100) * 100,
    costo: Math.round((precio * 0.68) / 100) * 100,
    canales: ["mayorista", "web"],
    nuevo: false,
    peso: 6000, largo: 40, ancho: 30, alto: 25,
    ...mas,
  };
};

export const PRODUCTOS: Producto[] = [
  p("yerba", "Yerba mate con palo", "10 × 1 kg", "Infusiones", 38500, 64, "bolsa", "#3f7d4a", { destacado: true, canales: ["mayorista", "web", "ml"], peso: 10400, descripcion: "Estacionada doce meses. Molienda media, con palo." }),
  p("cafe", "Café molido", "12 × 500 g", "Infusiones", 79200, 18, "bolsa", "#6b4430", { marca: "Loma Baja", descripcion: "Tueste medio, molienda para filtro." }),
  p("te", "Té negro en hebras", "20 × 100 g", "Infusiones", 41800, 0, "lata", "#8c3b2e", { marca: "Loma Baja" }),
  p("oliva", "Aceite de oliva", "6 × 500 ml", "Aceites", 61500, 22, "botella", "#8a8a2b", { marca: "Cerro Pardo", destacado: true, canales: ["mayorista", "web", "ml"], descripcion: "Extra virgen, primera prensada en frío." }),
  p("girasol", "Aceite de girasol", "4 × 5 l", "Aceites", 52400, null, "bidon", "#d6a021", { peso: 19000 }),
  p("arroz", "Arroz yamaní", "10 × 1 kg", "Almacén", 24900, 40, "bolsa", "#b98a4e"),
  p("lentejas", "Lentejas", "12 × 500 g", "Almacén", 19800, 55, "caja", "#9c6a3c"),
  p("garbanzos", "Garbanzos en lata", "24 × 350 g", "Almacén", 31200, 6, "lata", "#c98f3a", { avisoStock: 10 }),
  p("harina", "Harina integral", "10 × 1 kg", "Almacén", 12700, 90, "bolsa", "#a9835a", { largo: 0, ancho: 0, alto: 0 }),
  p("miel", "Miel pura", "12 × 500 g", "Dulces", 58900, 14, "frasco", "#d98c1f", { marca: "Cerro Pardo", nuevo: true, canales: ["mayorista", "web", "ml"] }),
  p("dulce", "Dulce de leche", "12 × 400 g", "Dulces", 33600, 31, "frasco", "#a5622d", { destacado: true }),
  p("frutilla", "Mermelada de frutilla", "12 × 390 g", "Dulces", 24, 27, "frasco", "#c2363f", { marca: "Cerro Pardo", moneda: "USD", precioPublico: 0, costo: 16, canales: [] }),
  { ...p("tornillos", "Tornillos autoperforantes", "Caja × 500", "Fijaciones", 18900, 120, "caja", "#5f6b78", { marca: "Ombú" }), empresaId: "ombu", sku: "OMB-1" },
  { ...p("pintura", "Látex interior", "20 l", "Pinturas", 74500, 9, "bidon", "#3a6ea5", { marca: "Ombú" }), empresaId: "ombu", sku: "OMB-2" },
  { ...p("sellador", "Sellador acrílico", "12 × 280 ml", "Pinturas", 36200, 15, "botella", "#7a7f88", { marca: "Ombú" }), empresaId: "ombu", sku: "OMB-3" },
];

const c = (id: string, nombre: string, contacto: string, direccion: string, localidad: string, descuento: number, mas: Partial<Cliente> = {}): Cliente => ({
  id, empresaId: "anden", nombre, contacto, direccion, localidad, descuento, aprobado: true, nota: "", cuit: "",
  mail: `${id}@ejemplo.com`, telefono: `11 5555 01${id.slice(1).padStart(2, "0")}`, ...mas,
});

export const CLIENTES: Cliente[] = [
  c("c1", "Almacén La Esquina", "Norma Duarte", "Calle 12, 340", "Lanús", 10, { nota: "Recibe de 8 a 12." }),
  c("c2", "Dietética Brote", "Julián Rey", "Pasaje Sur 88", "Caballito", 5),
  c("c3", "Autoservicio El Trébol", "Carla Montes", "Avenida Norte 1520", "Morón", 15),
  c("c4", "Kiosco 24", "Diego Funes", "Calle 4, 71", "Avellaneda", 0),
  c("c5", "Mercadito del Sur", "Paula Ríos", "Calle 9, 1210", "Quilmes", 0, { aprobado: false }),
  c("c6", "Corralón Tres Hermanos", "Hugo Vera", "Ruta 8, km 50", "Pilar", 8, { empresaId: "ombu" }),
];

const r = (productoId: string, cantidad: number) => {
  const producto = PRODUCTOS.find((x) => x.id === productoId)!;
  return { productoId, nombre: `${producto.nombre}, ${producto.presentacion}`, precio: producto.precio, cantidad };
};

const ped = (codigo: string, clienteId: string, cuando: string, estado: Pedido["estado"], pagado: boolean, entrega: string, renglones: Pedido["renglones"], mas: Partial<Pedido> = {}): Pedido => ({
  codigo, empresaId: "anden", clienteId, cuando, estado, pagado, entrega, renglones, envio: 0, seguimiento: "", factura: "", nota: "", controlado: {},
  historial: [{ cuando, texto: "Entró desde la tienda" }],
  descuento: CLIENTES.find((x) => x.id === clienteId)!.descuento,
  ...mas,
});

export const PEDIDOS: Pedido[] = [
  ped("1048", "c1", "Hoy, 9:12", "nuevo", false, "Reparto propio", [r("yerba", 4), r("arroz", 2), r("dulce", 2)], { nota: "Tocar timbre en el local de al lado." }),
  ped("1047", "c3", "Hoy, 8:40", "nuevo", false, "Reparto propio", [r("girasol", 6), r("harina", 10), r("lentejas", 5)]),
  ped("1046", "c2", "Ayer, 18:05", "confirmado", true, "Retiro en depósito", [r("miel", 2), r("oliva", 2)]),
  ped("1045", "c1", "Ayer, 11:30", "preparado", true, "Reparto propio", [r("cafe", 2), r("yerba", 3)], { controlado: { cafe: 2, yerba: 3 }, envio: 8500 }),
  ped("1044", "c4", "Lunes, 16:20", "entregado", false, "Retiro en depósito", [r("garbanzos", 5), r("te", 1)], { factura: "C 0001-00000231" }),
  ped("1043", "c3", "Lunes, 10:02", "entregado", true, "Reparto propio", [r("yerba", 8), r("girasol", 4)], { factura: "C 0001-00000230", envio: 8500 }),
  ped("1042", "c2", "Viernes, 15:44", "cancelado", false, "Retiro en depósito", [r("te", 4)]),
  ped("201", "c6", "Hoy, 10:20", "nuevo", false, "Retiro en local", [r("tornillos", 3), r("pintura", 2)], { empresaId: "ombu" }),
];

const m = (id: string, productoId: string, cuando: string, motivo: string, cambio: number, queda: number): Movimiento => ({ id, empresaId: "anden", productoId, cuando, motivo, cambio, queda });

export const MOVIMIENTOS: Movimiento[] = [
  m("m1", "yerba", "Hoy, 9:12", "Pedido 1048", -4, 64),
  m("m2", "yerba", "Ayer, 11:30", "Pedido 1045", -3, 68),
  m("m3", "yerba", "Lunes, 8:15", "Ingreso con escáner", 40, 71),
  m("m4", "miel", "Ayer, 18:05", "Pedido 1046", -2, 14),
  m("m5", "garbanzos", "Lunes, 16:20", "Pedido 1044", -5, 6),
];

/** Ventas confirmadas por día, en miles de pesos. La semana anterior sirve para comparar. */
export const VENTAS_SEMANA = [
  { dia: "Mié", monto: 412, antes: 380 }, { dia: "Jue", monto: 385, antes: 402 }, { dia: "Vie", monto: 640, antes: 515 }, { dia: "Sáb", monto: 298, antes: 260 },
  { dia: "Dom", monto: 0, antes: 0 }, { dia: "Lun", monto: 725, antes: 590 }, { dia: "Mar", monto: 531, antes: 470 },
];

/** Lo que se pega en la muestra de Importar: cambia precios, suma dos productos y trae un renglón incompleto. */
export const PLANILLA = `Código\tDescripción\tPresentación\tMayorista s/IVA\tExist.\tRubro
AND-101\tYerba mate con palo\t10 × 1 kg\t41.200\t64\tInfusiones
AND-104\tAceite de oliva\t6 × 500 ml\t61.500\t48\tAceites
AND-107\tLentejas\t12 × 500 g\t19.800\t55\tAlmacén
AND-130\tPolenta instantánea\t12 × 500 g\t16.900\t60\tAlmacén
AND-131\tCacao amargo\t10 × 180 g\t44.300\t25\tInfusiones
AND-132\tVinagre de manzana\t12 × 500 ml\t\t30\tAceites`;
