export type EstadoPedido = "nuevo" | "confirmado" | "preparado" | "entregado" | "cancelado";
export type Envase = "bolsa" | "botella" | "frasco" | "caja" | "lata" | "bidon";

export type Producto = {
  id: string;
  empresaId: string;
  nombre: string;
  presentacion: string;
  rubro: string;
  precio: number;
  /** null = no se controla el stock de este producto. */
  stock: number | null;
  visible: boolean;
  envase: Envase;
  tinte: string;
};

export type Cliente = {
  id: string;
  empresaId: string;
  nombre: string;
  contacto: string;
  localidad: string;
  /** Descuento de su lista de precios, en %. */
  descuento: number;
  aprobado: boolean;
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
};
