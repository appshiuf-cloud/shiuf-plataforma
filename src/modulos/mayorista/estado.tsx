"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { crearAlmacen } from "@/base/almacen.ts";
import { useSesion } from "@/base/sesion.tsx";
import { CLIENTES, MOVIMIENTOS, PEDIDOS, PRODUCTOS } from "./ejemplo.ts";
import { ESTADOS, deEmpresa, moverPorPedido } from "./logica.ts";
import type { Cliente, EstadoPedido, Movimiento, Pedido, Producto, Renglon } from "./tipos.ts";

type Mayorista = {
  productos: Producto[];
  clientes: Cliente[];
  pedidos: Pedido[];
  movimientos: Movimiento[];
  /** Cliente con el que se mira la tienda en la muestra. */
  comprador: Cliente | undefined;
  /** Crea o actualiza según el id. Devuelve el id. */
  guardarProducto: (producto: Producto) => string;
  /** Cambia varios a la vez. Devuelve cómo deshacerlo. */
  cambiarProductos: (ids: string[], cambio: (p: Producto) => Producto) => () => void;
  borrarProductos: (ids: string[]) => () => void;
  sumarProductos: (nuevos: Producto[], cambios: { id: string; datos: Partial<Producto> }[]) => () => void;
  ponerStock: (cantidades: Record<string, number>, motivo: string) => () => void;
  guardarCliente: (cliente: Cliente) => string;
  moverPedido: (codigo: string, estado: EstadoPedido) => void;
  cambiarPedido: (codigo: string, cambios: Partial<Pedido>, suceso?: string) => void;
  /** Cambia lo pedido y acomoda el stock por la diferencia. */
  editarRenglones: (codigo: string, renglones: Renglon[]) => void;
  /** Descuenta el stock y devuelve el código del pedido nuevo. */
  crearPedido: (pedido: Pick<Pedido, "clienteId" | "entrega" | "renglones" | "descuento" | "nota">, origen: string) => string;
};

const almacen = {
  productos: crearAlmacen("productos", PRODUCTOS),
  clientes: crearAlmacen("clientes", CLIENTES),
  pedidos: crearAlmacen("pedidos", PEDIDOS),
  movimientos: crearAlmacen("movimientos", MOVIMIENTOS),
};

const Contexto = createContext<Mayorista | null>(null);
const nuevoId = () => Math.random().toString(36).slice(2, 10);

export function ProveedorMayorista({ children }: { children: ReactNode }) {
  const { empresa } = useSesion();
  const [productos, setProductos] = almacen.productos.useValor();
  const [clientes, setClientes] = almacen.clientes.useValor();
  const [pedidos, setPedidos] = almacen.pedidos.useValor();
  const [movimientos, setMovimientos] = almacen.movimientos.useValor();

  const valor = useMemo<Mayorista>(() => {
    const propio = { pedidos: deEmpresa(pedidos, empresa.id), clientes: deEmpresa(clientes, empresa.id) };
    const deshacer = () => { setProductos(productos); setMovimientos(movimientos); };
    const anotar = (lista: Producto[], motivo: string) =>
      setMovimientos((antes) => [
        ...lista.flatMap((p) => {
          const previo = productos.find((x) => x.id === p.id)?.stock ?? 0;
          return p.stock !== null && p.stock !== previo
            ? [{ id: nuevoId(), empresaId: empresa.id, productoId: p.id, cuando: "Recién", motivo, cambio: p.stock - previo, queda: p.stock }]
            : [];
        }),
        ...antes,
      ]);
    const cambiarPedido: Mayorista["cambiarPedido"] = (codigo, cambios, suceso) =>
      setPedidos((lista) =>
        lista.map((x) =>
          x.codigo === codigo && x.empresaId === empresa.id
            ? { ...x, ...cambios, historial: suceso ? [...x.historial, { cuando: "Recién", texto: suceso }] : x.historial }
            : x,
        ),
      );
    const moverStock = (renglones: Pedido["renglones"], signo: 1 | -1, motivo: string) => {
      const despues = moverPorPedido(productos, renglones, signo);
      setProductos(despues);
      anotar(despues, motivo);
    };

    return {
      ...propio,
      productos: deEmpresa(productos, empresa.id),
      movimientos: deEmpresa(movimientos, empresa.id),
      comprador: propio.clientes.find((x) => x.aprobado),
      guardarProducto: (producto) => {
        const id = producto.id || nuevoId();
        const listo = { ...producto, id };
        setProductos((lista) => (producto.id ? lista.map((x) => (x.id === id ? listo : x)) : [listo, ...lista]));
        anotar([listo], producto.id ? "Cambio a mano" : "Carga inicial");
        return id;
      },
      cambiarProductos: (ids, cambio) => {
        setProductos((lista) => lista.map((x) => (ids.includes(x.id) ? cambio(x) : x)));
        return deshacer;
      },
      borrarProductos: (ids) => {
        setProductos((lista) => lista.filter((x) => !ids.includes(x.id)));
        return deshacer;
      },
      sumarProductos: (nuevos, cambios) => {
        const despues = [
          ...nuevos.map((x) => ({ ...x, id: nuevoId() })),
          ...productos.map((x) => ({ ...x, ...cambios.find((k) => k.id === x.id)?.datos })),
        ];
        setProductos(despues);
        anotar(despues.filter((x) => x.empresaId === empresa.id), "Importación");
        return deshacer;
      },
      ponerStock: (cantidades, motivo) => {
        const despues = productos.map((x) => (x.id in cantidades ? { ...x, stock: cantidades[x.id] } : x));
        setProductos(despues);
        anotar(despues, motivo);
        return deshacer;
      },
      guardarCliente: (cliente) => {
        const id = cliente.id || nuevoId();
        setClientes((lista) => (cliente.id ? lista.map((x) => (x.id === id ? cliente : x)) : [{ ...cliente, id }, ...lista]));
        return id;
      },
      cambiarPedido,
      moverPedido: (codigo, estado) => {
        const pedido = propio.pedidos.find((x) => x.codigo === codigo);
        if (pedido && estado === "cancelado") moverStock(pedido.renglones, 1, `Cancelado ${codigo}`);
        cambiarPedido(codigo, { estado }, ESTADOS[estado].nombre);
      },
      editarRenglones: (codigo, renglones) => {
        const pedido = propio.pedidos.find((x) => x.codigo === codigo);
        if (!pedido) return;
        const despues = moverPorPedido(moverPorPedido(productos, pedido.renglones, 1), renglones, -1);
        setProductos(despues);
        anotar(despues, `Pedido ${codigo} editado`);
        cambiarPedido(codigo, { renglones, controlado: {} }, "Cambió lo pedido");
      },
      crearPedido: (datos, origen) => {
        const codigo = String(Math.max(1000, ...propio.pedidos.map((x) => Number(x.codigo))) + 1);
        const base: Pedido = { ...datos, codigo, empresaId: empresa.id, cuando: "Recién", estado: "nuevo", pagado: false, envio: 0, seguimiento: "", factura: "", controlado: {}, historial: [{ cuando: "Recién", texto: origen }] };
        setPedidos((lista) => [base, ...lista]);
        moverStock(datos.renglones, -1, `Pedido ${codigo}`);
        return codigo;
      },
    };
  }, [productos, clientes, pedidos, movimientos, empresa.id, setProductos, setClientes, setPedidos, setMovimientos]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useMayorista(): Mayorista {
  const estado = useContext(Contexto);
  if (!estado) throw new Error("useMayorista se usa dentro de ProveedorMayorista");
  return estado;
}
