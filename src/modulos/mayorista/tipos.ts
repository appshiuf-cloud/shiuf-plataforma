import type { Moneda } from "../../base/tipos.ts";

export type EstadoPedido = "nuevo" | "confirmado" | "preparado" | "entregado" | "cancelado";
export type Envase = "bolsa" | "botella" | "frasco" | "caja" | "lata" | "bidon";
export type Canal = "mayorista" | "web" | "ml";

export type Producto = {
  id: string;
  empresaId: string;
  nombre: string;
  sku: string;
  /** Código de barras. Vacío = sin cargar. */
  codigo: string;
  marca: string;
  rubro: string;
  presentacion: string;
  descripcion: string;
  /** La primera es la portada. */
  fotos: string[];
  /** Precio mayorista, en `moneda`. */
  precio: number;
  moneda: Moneda;
  /** Precio de venta al público, siempre en pesos. 0 = sin cargar. */
  precioPublico: number;
  /** Costo, en `moneda`. 0 = sin cargar. */
  costo: number;
  /** null = no se controla el stock de este producto. */
  stock: number | null;
  /** Avisar cuando quedan esta cantidad o menos. */
  avisoStock: number;
  canales: Canal[];
  destacado: boolean;
  nuevo: boolean;
  /** Peso en gramos y medidas en centímetros del bulto embalado. 0 = sin cargar. */
  peso: number;
  largo: number;
  ancho: number;
  alto: number;
  /** Dibujo de respaldo para cuando no hay foto. */
  envase: Envase;
  tinte: string;
};

export type Movimiento = { id: string; empresaId: string; productoId: string; cuando: string; motivo: string; cambio: number; queda: number };

export type Cliente = {
  id: string;
  empresaId: string;
  nombre: string;
  contacto: string;
  mail: string;
  telefono: string;
  cuit: string;
  direccion: string;
  localidad: string;
  /** Descuento de su lista de precios, en %. */
  descuento: number;
  aprobado: boolean;
  nota: string;
};

export type Renglon = { productoId: string; nombre: string; precio: number; cantidad: number };

export type Pedido = {
  codigo: string;
  empresaId: string;
  clienteId: string;
  cuando: string;
  estado: EstadoPedido;
  pagado: boolean;
  entrega: string;
  descuento: number;
  renglones: Renglon[];
  /** Costo de envío que se le cobra al cliente. */
  envio: number;
  seguimiento: string;
  /** Número de factura. Vacío = sin factura. */
  factura: string;
  nota: string;
  /** Unidades ya controladas con el escáner, por producto. */
  controlado: Record<string, number>;
  historial: { cuando: string; texto: string }[];
};
