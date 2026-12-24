"use client";

import { useState } from "react";
import { Icono } from "@/base/diseno/icono.tsx";
import { coincide } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { FotoProducto } from "../portada.tsx";
import { useMayorista } from "../estado.tsx";
import { enPesos } from "../logica.ts";
import type { Renglon } from "../tipos.ts";

/** Arma o corrige lo que lleva un pedido. Lo usan el pedido nuevo y la edición. */
export function EditorRenglones({ renglones, alCambiar }: { renglones: Renglon[]; alCambiar: (r: Renglon[]) => void }) {
  const { t, plata } = useTexto();
  const { empresa } = useSesion();
  const { productos } = useMayorista();
  const [busqueda, setBusqueda] = useState("");
  const hallados = busqueda.trim() ? productos.filter((p) => p.precio > 0 && !renglones.some((r) => r.productoId === p.id) && coincide(`${p.nombre} ${p.sku} ${p.codigo}`, busqueda)).slice(0, 5) : [];
  const poner = (id: string, cantidad: number) => alCambiar(renglones.map((r) => (r.productoId === id ? { ...r, cantidad } : r)));

  return (
    <div className="editor-renglones">
      <label className="buscador">
        <Icono nombre="buscar" />
        <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder={t("Sumar un producto por nombre, SKU o código")} aria-label={t("Sumar un producto por nombre, SKU o código")} />
      </label>
      {hallados.length > 0 && (
        <ul className="hallados">
          {hallados.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => { alCambiar([...renglones, { productoId: p.id, nombre: `${p.nombre}, ${p.presentacion}`, precio: enPesos(p, empresa.dolar), cantidad: 1 }]); setBusqueda(""); }}>
                <FotoProducto producto={p} /><span><b>{p.nombre}</b><small>{p.presentacion}{p.stock !== null && `. ${t("Quedan {n}", { n: p.stock })}`}</small></span><b>{plata(enPesos(p, empresa.dolar))}</b>
              </button>
            </li>
          ))}
        </ul>
      )}
      <ul className="renglones-editables">
        {renglones.map((r) => (
          <li key={r.productoId}>
            <span><b>{r.nombre}</b><small>{t("{precio} cada uno", { precio: plata(r.precio) })}</small></span>
            <input className="angosto" inputMode="numeric" aria-label={t("Cantidad de {nombre}", { nombre: r.nombre })} value={r.cantidad || ""} onChange={(e) => poner(r.productoId, Number(e.target.value.replace(/\D/g, "")))} />
            <span className="num">{plata(r.precio * r.cantidad)}</span>
            <button type="button" className="redondo" aria-label={t("Quitar {nombre}", { nombre: r.nombre })} onClick={() => alCambiar(renglones.filter((x) => x !== r))}><Icono nombre="cerrar" tamano={18} /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Cuenta({ subtotal, rebaja, envio, total, descuento }: { subtotal: number; rebaja: number; envio: number; total: number; descuento: number }) {
  const { t, plata } = useTexto();
  return (
    <dl className="cuenta">
      {(rebaja > 0 || envio > 0) && <><dt>{t("Subtotal")}</dt><dd>{plata(subtotal)}</dd></>}
      {rebaja > 0 && <><dt>{t("Descuento de {n} %", { n: descuento })}</dt><dd>− {plata(rebaja)}</dd></>}
      {envio > 0 && <><dt>{t("Envío")}</dt><dd>{plata(envio)}</dd></>}
      <dt className="total">{t("Total")}</dt><dd className="total">{plata(total)}</dd>
    </dl>
  );
}
