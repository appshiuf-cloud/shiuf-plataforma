"use client";

import { useState } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Buscador, BotonEnlace, Encabezado, Estado, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide, cuantos, plata } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "../estado.tsx";
import { ESTADOS, totales } from "../logica.ts";
import type { EstadoPedido } from "../tipos.ts";

type Filtro = "todos" | EstadoPedido;

export function Pedidos() {
  const { empresa } = useSesion();
  const { pedidos, clientes } = useMayorista();
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busqueda, setBusqueda] = useState("");
  const clienteDe = (id: string) => clientes.find((c) => c.id === id)?.nombre ?? "Cliente borrado";
  const contar = (estado: EstadoPedido) => pedidos.filter((p) => p.estado === estado).length;
  const visibles = pedidos.filter(
    (p) => (filtro === "todos" || p.estado === filtro) && (coincide(clienteDe(p.clienteId), busqueda) || p.codigo.includes(busqueda.trim())),
  );
  const nuevos = contar("nuevo");

  return (
    <>
      <Encabezado
        titulo="Pedidos"
        bajada={pedidos.length ? (nuevos ? `${cuantos(nuevos, "pedido espera que lo confirmes", "pedidos esperan que los confirmes")}.` : "No hay pedidos sin confirmar.") : undefined}
      />
      {pedidos.length === 0 ? (
        <Vacio titulo="Todavía no entró ningún pedido" accion={<BotonEnlace href="/tienda" icono="tienda">Ver mi tienda</BotonEnlace>}>
          Cuando un cliente envíe el primero desde tu tienda, aparece acá.
        </Vacio>
      ) : (
        <>
          <div className="barra">
            <Filtros
              nombre="Estado del pedido"
              valor={filtro}
              alCambiar={setFiltro}
              opciones={[
                { id: "todos", texto: "Todos", cantidad: pedidos.length },
                { id: "nuevo", texto: "Nuevos", cantidad: nuevos },
                { id: "confirmado", texto: "Confirmados", cantidad: contar("confirmado") },
                { id: "preparado", texto: "Preparados", cantidad: contar("preparado") },
                { id: "entregado", texto: "Entregados", cantidad: contar("entregado") },
              ]}
            />
            <Buscador valor={busqueda} alCambiar={setBusqueda} texto="Buscar cliente o número" />
          </div>
          {visibles.length === 0 ? (
            <Vacio titulo="Nada con ese filtro">Probá con otro estado o borrá la búsqueda.</Vacio>
          ) : (
            <Tabla
              nombre="Pedidos"
              filas={visibles}
              clave={(p) => p.codigo}
              columnas={[
                { titulo: "Cliente", movil: "titulo", celda: (p) => <Enlace href={`/mayorista/pedidos/${p.codigo}`} className="fila-link">{clienteDe(p.clienteId)}</Enlace> },
                { titulo: "Pedido", celda: (p) => p.codigo },
                { titulo: "Entró", celda: (p) => p.cuando },
                { titulo: "Estado", celda: (p) => <Estado tono={ESTADOS[p.estado].tono}>{ESTADOS[p.estado].nombre}</Estado> },
                { titulo: "Pago", celda: (p) => (p.pagado ? "Pagado" : p.estado === "cancelado" ? "" : "Debe") },
                { titulo: "Total", numero: true, celda: (p) => <b>{plata(totales(p.renglones, p.descuento).total, empresa.moneda)}</b> },
              ]}
            />
          )}
        </>
      )}
    </>
  );
}
