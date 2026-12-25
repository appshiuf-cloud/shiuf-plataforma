/** Lo que se configura por empresa. Si algo cambia de un cliente a otro, va acá y no en el código. */
export type ModuloId = "mayorista" | "precios" | "turnos";
export type Rol = "duenio" | "encargado" | "vendedor";
export type Moneda = "ARS" | "USD";

export type Empresa = {
  id: string;
  nombre: string;
  /** Color de la marca del cliente, en hexadecimal. */
  color: string;
  /** Subdominio: andén.shiuf.io se guarda como "anden". */
  direccion: string;
  modulos: ModuloId[];
  /** Compra mínima del pedido mayorista. 0 = sin mínimo. */
  compraMinima: number;
  entregas: string[];
  pagos: string[];
  /** Cuánto puede bajar un precio publicado antes de avisar, en %. */
  toleranciaPrecio: number;
  /** Pesos por dólar para los productos con precio en dólares. */
  dolar: number;
  ivaIncluido: boolean;
  mail: string;
  telefono: string;
  /** Conexiones prendidas y su configuración, por id del catálogo de conexiones. */
  conexiones: Record<string, Conexion>;
};

export type Conexion = { stockManda: "shiuf" | "afuera"; envia: string[]; ultima: string };

export type Persona = { id: string; empresaId: string; nombre: string; mail: string; rol: Rol };
