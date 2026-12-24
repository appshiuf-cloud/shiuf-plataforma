"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useSesion } from "@/base/sesion.tsx";
import { CLIENTES, PEDIDOS, PRODUCTOS } from "./ejemplo.ts";
import { deEmpresa } from "./logica.ts";
import type { Cliente, EstadoPedido, Pedido, Producto } from "./tipos.ts";

type Mayorista = {
  productos: Producto[];
  clientes: Cliente[];
  pedidos: Pedido[];
  /** Cliente con el que se mira la tienda en la muestra. */
  comprador: Cliente | undefined;
  cambiarProducto: (id: string, cambios: Partial<Producto>) => void;
  sumarProductos: (nuevos: Producto[]) => void;
  cambiarCliente: (id: string, cambios: Partial<Cliente>) => void;
  moverPedido: (codigo: string, estado: EstadoPedido) => void;
  marcarPago: (codigo: string, pagado: boolean) => void;
  /** Devuelve el código del pedido nuevo. */
  enviarPedido: (pedido: Pick<Pedido, "clienteId" | "entrega" | "renglones" | "descuento">) => string;
};

const Contexto = createContext<Mayorista | null>(null);

export function ProveedorMayorista({ children }: { children: ReactNode }) {
  const { empresa } = useSesion();
  const [productos, setProductos] = useState(PRODUCTOS);
  const [clientes, setClientes] = useState(CLIENTES);
  const [pedidos, setPedidos] = useState(PEDIDOS);

  const valor = useMemo<Mayorista>(() => {
    const propio = { pedidos: deEmpresa(pedidos, empresa.id), clientes: deEmpresa(clientes, empresa.id) };
    const cambiarPedido = (codigo: string, cambios: Partial<Pedido>) =>
      setPedidos((lista) => lista.map((x) => (x.codigo === codigo && x.empresaId === empresa.id ? { ...x, ...cambios } : x)));
    return {
      ...propio,
      productos: deEmpresa(productos, empresa.id),
      comprador: propio.clientes.find((x) => x.aprobado),
      cambiarProducto: (id, cambios) => setProductos((lista) => lista.map((x) => (x.id === id ? { ...x, ...cambios } : x))),
      sumarProductos: (nuevos) => setProductos((lista) => [...lista, ...nuevos]),
      cambiarCliente: (id, cambios) => setClientes((lista) => lista.map((x) => (x.id === id ? { ...x, ...cambios } : x))),
      moverPedido: (codigo, estado) => cambiarPedido(codigo, { estado }),
      marcarPago: (codigo, pagado) => cambiarPedido(codigo, { pagado }),
      enviarPedido: (datos) => {
        const codigo = String(Math.max(1000, ...propio.pedidos.map((x) => Number(x.codigo))) + 1);
        setPedidos((lista) => [{ ...datos, codigo, empresaId: empresa.id, cuando: "Recién", estado: "nuevo", pagado: false }, ...lista]);
        return codigo;
      },
    };
  }, [productos, clientes, pedidos, empresa.id]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useMayorista(): Mayorista {
  const estado = useContext(Contexto);
  if (!estado) throw new Error("useMayorista se usa dentro de ProveedorMayorista");
  return estado;
}
