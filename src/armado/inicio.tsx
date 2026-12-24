"use client";

import { useSyncExternalStore } from "react";
import { Barras } from "@/base/diseno/barras.tsx";
import { Cohete } from "@/base/diseno/cohete.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { BotonEnlace, Ficha, Vacio } from "@/base/diseno/piezas.tsx";
import { cuantos, plata } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "@/modulos/mayorista/estado.tsx";
import { VENTAS_SEMANA } from "@/modulos/mayorista/ejemplo.ts";
import { deudaDe, totales } from "@/modulos/mayorista/logica.ts";
import { usePrecios } from "@/modulos/precios/estado.tsx";

const sinCambios = () => () => {};

/** El cielo acompaña la hora: día, atardecer y noche. En el servidor siempre es de día. */
function useCielo(): "dia" | "atardecer" | "noche" {
  const hora = useSyncExternalStore(sinCambios, () => new Date().getHours(), () => 12);
  return hora >= 7 && hora < 17 ? "dia" : hora >= 17 && hora < 20 ? "atardecer" : "noche";
}

export function Inicio() {
  const cielo = useCielo();
  const { empresa } = useSesion();
  const { pedidos, productos, clientes } = useMayorista();
  const { alertas } = usePrecios();
  const vende = empresa.modulos.includes("mayorista");
  const vigila = empresa.modulos.includes("precios");

  const nuevos = vende ? pedidos.filter((p) => p.estado === "nuevo") : [];
  const deuda = deudaDe(pedidos);
  const porConfirmar = nuevos.reduce((s, p) => s + totales(p.renglones, p.descuento).total, 0);
  const agotados = vende ? productos.filter((p) => p.stock === 0) : [];
  const esperan = vende ? clientes.filter((c) => !c.aprobado) : [];
  const sinAvisar = vigila ? alertas.filter((a) => !a.avisada) : [];

  const tareas = [
    ...nuevos.map((p) => ({ id: p.codigo, titulo: `Confirmar el pedido de ${clientes.find((c) => c.id === p.clienteId)?.nombre}`, detalle: `${p.cuando}. ${plata(totales(p.renglones, p.descuento).total, empresa.moneda)}`, ruta: `/mayorista/pedidos/${p.codigo}`, icono: "pedidos" as const })),
    ...(sinAvisar.length ? [{ id: "alertas", titulo: `Avisar por ${cuantos(sinAvisar.length, "precio bajo", "precios bajos")}`, detalle: "Venden tus productos por debajo de tu mínimo", ruta: "/precios/alertas", icono: "alertas" as const }] : []),
    ...esperan.map((c) => ({ id: c.id, titulo: `Darle acceso a ${c.nombre}`, detalle: `Pidió ver tu lista desde ${c.localidad}`, ruta: "/mayorista/clientes", icono: "clientes" as const })),
    ...agotados.map((p) => ({ id: p.id, titulo: `Reponer ${p.nombre.toLowerCase()}`, detalle: "Tus clientes lo ven agotado", ruta: "/mayorista/productos", icono: "productos" as const })),
  ];
  const nuevaDelTodo = vende ? productos.length === 0 && pedidos.length === 0 : !vigila;

  return (
    <>
      <section className={`cielo c-${cielo} ${cielo === "noche" ? "osc" : ""}`}>
        {cielo === "noche" && <span className="estrellas" aria-hidden="true" />}
        <Cohete />
        <div className="cielo-texto">
          <h1>
            {nuevaDelTodo ? <>{empresa.nombre} ya tiene su lugar. <span className="cristal">Falta tu lista.</span></>
              : nuevos.length ? <>{cuantos(nuevos.length, "pedido nuevo", "pedidos nuevos")}. <span className="cristal">{nuevos.length === 1 ? "Listo" : "Listos"} para confirmar.</span></>
                : <>Todo confirmado. <span className="cristal">Seguí vendiendo.</span></>}
          </h1>
          {nuevaDelTodo ? <BotonEnlace href={vende ? "/mayorista/productos" : "/ajustes"} tipo="principal">{vende ? "Cargar mis productos" : "Elegir mis módulos"}</BotonEnlace>
            : nuevos.length > 0 && <BotonEnlace href="/mayorista/pedidos" tipo="principal">Ver los pedidos</BotonEnlace>}
        </div>
        {vende && !nuevaDelTodo && (
          <dl className="vidrio">
            <div><dt>Por confirmar</dt><dd>{plata(porConfirmar, empresa.moneda)}</dd></div>
            <div><dt>Te deben</dt><dd>{plata(deuda, empresa.moneda)}</dd></div>
            <div><dt>{vigila ? "Precios por debajo" : "Productos en lista"}</dt><dd>{vigila ? alertas.length : productos.length}</dd></div>
          </dl>
        )}
      </section>
      <div className="dos ancha-izquierda">
        <Ficha titulo="Para resolver hoy">
          {tareas.length === 0 ? (
            <Vacio titulo="Nada pendiente">Cuando algo necesite una decisión tuya, aparece acá.</Vacio>
          ) : (
            <ul className="enlaces">
              {tareas.map((t) => (
                <li key={t.id}>
                  <Enlace href={t.ruta}>
                    <Icono nombre={t.icono} />
                    <span><b>{t.titulo}</b><small>{t.detalle}</small></span>
                    <Icono nombre="flecha" tamano={18} />
                  </Enlace>
                </li>
              ))}
            </ul>
          )}
        </Ficha>
        {empresa.id === "anden" && vende && (
          <Ficha titulo="Ventas de la semana" accion={<small className="suave">En miles de pesos</small>}>
            <Barras nombre="Ventas por día en miles de pesos" datos={VENTAS_SEMANA.map((d) => ({ etiqueta: d.dia, valor: d.monto, texto: String(d.monto) }))} />
          </Ficha>
        )}
      </div>
    </>
  );
}
