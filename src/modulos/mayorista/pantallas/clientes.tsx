"use client";

import { useState } from "react";
import { Boton, Buscador, Encabezado, Estado, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide, cuantos, plata } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "../estado.tsx";
import { deudaDe } from "../logica.ts";

const LISTAS = [0, 5, 8, 10, 15, 20];

export function Clientes() {
  const { empresa } = useSesion();
  const { clientes, pedidos, cambiarCliente } = useMayorista();
  const [busqueda, setBusqueda] = useState("");
  const esperan = clientes.filter((c) => !c.aprobado).length;
  const visibles = clientes.filter((c) => coincide(`${c.nombre} ${c.localidad}`, busqueda)).sort((a, b) => Number(a.aprobado) - Number(b.aprobado));
  const deuda = (id: string) => deudaDe(pedidos.filter((p) => p.clienteId === id));

  return (
    <>
      <Encabezado titulo="Clientes" bajada={clientes.length ? (esperan ? `${cuantos(esperan, "cliente pidió", "clientes pidieron")} acceso a tu lista.` : `${cuantos(clientes.length, "cliente ve", "clientes ven")} tus precios.`) : undefined} />
      {clientes.length === 0 ? (
        <Vacio titulo="Todavía no tenés clientes">Cuando alguien pida acceso a tu lista, lo aprobás desde acá y le asignás su descuento.</Vacio>
      ) : (
        <>
          <div className="barra"><Buscador valor={busqueda} alCambiar={setBusqueda} texto="Buscar por nombre o localidad" /></div>
          {visibles.length === 0 ? (
            <Vacio titulo="Nadie con ese nombre">Revisá cómo está escrito.</Vacio>
          ) : (
            <Tabla
              nombre="Clientes"
              filas={visibles}
              clave={(c) => c.id}
              columnas={[
                { titulo: "Cliente", movil: "titulo", celda: (c) => <span><b>{c.nombre}</b><small>{c.contacto}</small></span> },
                { titulo: "Localidad", celda: (c) => c.localidad },
                {
                  titulo: "Su lista",
                  celda: (c) => (
                    <select aria-label={`Descuento de ${c.nombre}`} value={c.descuento} onChange={(e) => cambiarCliente(c.id, { descuento: Number(e.target.value) })}>
                      {LISTAS.map((d) => <option key={d} value={d}>{d ? `${d} % menos` : "Precio de lista"}</option>)}
                    </select>
                  ),
                },
                { titulo: "Debe", numero: true, celda: (c) => (deuda(c.id) ? plata(deuda(c.id), empresa.moneda) : <span className="suave">Nada</span>) },
                { titulo: "Acceso", celda: (c) => (c.aprobado ? <Estado tono="bien">Aprobado</Estado> : <Boton onClick={() => cambiarCliente(c.id, { aprobado: true })}>Aprobar</Boton>) },
              ]}
            />
          )}
        </>
      )}
    </>
  );
}
