/** Lo que se configura por empresa. Si algo cambia de un cliente a otro, va acá y no en el código. */
export type ModuloId = "mayorista" | "precios";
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
  moneda: Moneda;
  /** Compra mínima del pedido mayorista. 0 = sin mínimo. */
  compraMinima: number;
  entregas: string[];
  pagos: string[];
  /** Cuánto puede bajar un precio publicado antes de avisar, en %. */
  toleranciaPrecio: number;
};

export type Persona = { id: string; empresaId: string; nombre: string; mail: string; rol: Rol };
