"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { crearAlmacen } from "@/base/almacen.ts";
import { useSesion } from "@/base/sesion.tsx";
import { PRODUCTOS, PUBLICACIONES, VENDEDORES } from "./ejemplo.ts";
import { alertasDe, type Alerta } from "./logica.ts";
import type { ProductoVigilado, Publicacion, Vendedor } from "./tipos.ts";

type Precios = {
  productos: ProductoVigilado[];
  publicaciones: Publicacion[];
  vendedores: Vendedor[];
  alertas: Alerta[];
  vendedorDe: (id: string) => Vendedor | undefined;
  marcarAvisadas: (ids: string[], avisada: boolean) => void;
  cambiarMinimo: (productoId: string, minimo: number) => void;
};

const almacen = { productos: crearAlmacen("vigilados", PRODUCTOS), publicaciones: crearAlmacen("publicaciones", PUBLICACIONES) };
const Contexto = createContext<Precios | null>(null);

export function ProveedorPrecios({ children }: { children: ReactNode }) {
  const { empresa } = useSesion();
  const [productos, setProductos] = almacen.productos.useValor();
  const [publicaciones, setPublicaciones] = almacen.publicaciones.useValor();

  const valor = useMemo<Precios>(() => {
    const propios = productos.filter((p) => p.empresaId === empresa.id);
    const propias = publicaciones.filter((p) => p.empresaId === empresa.id);
    const vendedores = VENDEDORES.filter((v) => v.empresaId === empresa.id);
    return {
      productos: propios,
      publicaciones: propias,
      vendedores,
      alertas: alertasDe(propias, propios, empresa.toleranciaPrecio),
      vendedorDe: (id) => vendedores.find((v) => v.id === id),
      marcarAvisadas: (ids, avisada) => setPublicaciones((lista) => lista.map((p) => (ids.includes(p.id) ? { ...p, avisada } : p))),
      cambiarMinimo: (id, minimo) => setProductos((lista) => lista.map((p) => (p.id === id ? { ...p, minimo } : p))),
    };
  }, [productos, publicaciones, empresa.id, empresa.toleranciaPrecio, setProductos, setPublicaciones]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePrecios(): Precios {
  const estado = useContext(Contexto);
  if (!estado) throw new Error("usePrecios se usa dentro de ProveedorPrecios");
  return estado;
}
