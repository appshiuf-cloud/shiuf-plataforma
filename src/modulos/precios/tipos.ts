export type Vendedor = { id: string; empresaId: string; nombre: string; localidad: string };

export type ProductoVigilado = { id: string; empresaId: string; nombre: string; minimo: number };

export type Publicacion = {
  id: string;
  empresaId: string;
  productoId: string;
  vendedorId: string;
  precio: number;
  cuotas: string;
  desde: string;
  /** Últimos precios vistos, del más viejo al de hoy. */
  historia: number[];
  avisada: boolean;
};
