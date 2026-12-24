"use client";

import { useState } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Esmalte } from "@/base/diseno/icono.tsx";
import { Buscador, BotonEnlace, Encabezado, Estado, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useMayorista } from "../estado.tsx";
import { ESTADOS, deudaDe, totalDe } from "../logica.ts";
import type { EstadoPedido } from "../tipos.ts";

type Filtro = "todos" | EstadoPedido;

export function Pedidos() {
  const { t, plata, cuantos, momento } = useTexto();
  const { pedidos, clientes } = useMayorista();
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busqueda, setBusqueda] = useState("");
  const clienteDe = (id: string) => clientes.find((c) => c.id === id)?.nombre ?? t("Cliente borrado");
  const de = (estado: EstadoPedido) => pedidos.filter((p) => p.estado === estado);
  const visibles = pedidos.filter((p) => (filtro === "todos" || p.estado === filtro) && (coincide(clienteDe(p.clienteId), busqueda) || p.codigo.includes(busqueda.trim())));
  const nuevos = de("nuevo");
  const enCurso = [...de("confirmado"), ...de("preparado")];

  return (
    <>
      <Encabezado titulo={t("Pedidos")} bajada={pedidos.length ? (nuevos.length ? `${cuantos(nuevos.length, "pedido espera que lo confirmes", "pedidos esperan que los confirmes")}.` : t("No hay pedidos sin confirmar.")) : undefined}>
        {pedidos.length > 0 && <BotonEnlace href="/mayorista/escanear" icono="escaner">{t("Preparar con escáner")}</BotonEnlace>}
        <BotonEnlace href="/mayorista/pedidos/nuevo" tipo="principal">{t("Cargar un pedido")}</BotonEnlace>
      </Encabezado>
      {pedidos.length === 0 ? (
        <Vacio titulo={t("Todavía no entró ningún pedido")} accion={<BotonEnlace href="/tienda" icono="tienda">{t("Ver mi tienda")}</BotonEnlace>}>
          {t("Cuando un cliente envíe el primero desde tu tienda, aparece acá. También podés cargarlo vos.")}
        </Vacio>
      ) : (
        <>
          <div className="cifras">
            <div><Esmalte nombre="pedidos" color="violeta" grande /><span><b>{plata(nuevos.reduce((s, p) => s + totalDe(p), 0))}</b><small>{t("Por confirmar")}</small></span></div>
            <div><Esmalte nombre="envio" color="azul" grande /><span><b>{plata(enCurso.reduce((s, p) => s + totalDe(p), 0))}</b><small>{t("En preparación")}</small></span></div>
            <div><Esmalte nombre="pago" color="agua" grande /><span><b>{plata(deudaDe(pedidos))}</b><small>{t("Entregado sin cobrar")}</small></span></div>
          </div>
          <div className="barra">
            <Filtros
              nombre={t("Estado del pedido")}
              valor={filtro}
              alCambiar={setFiltro}
              opciones={[
                { id: "todos", texto: t("Todos"), cantidad: pedidos.length },
                { id: "nuevo", texto: t("Nuevos"), cantidad: nuevos.length },
                { id: "confirmado", texto: t("Confirmados"), cantidad: de("confirmado").length },
                { id: "preparado", texto: t("Preparados"), cantidad: de("preparado").length },
                { id: "entregado", texto: t("Entregados"), cantidad: de("entregado").length },
              ]}
            />
            <Buscador valor={busqueda} alCambiar={setBusqueda} texto={t("Buscar cliente o número")} />
          </div>
          {visibles.length === 0 ? (
            <Vacio titulo={t("Nada con ese filtro")}>{t("Probá con otro estado o borrá la búsqueda.")}</Vacio>
          ) : (
            <Tabla
              nombre={t("Pedidos")}
              filas={visibles}
              clave={(p) => p.codigo}
              columnas={[
                { titulo: t("Cliente"), movil: "titulo", celda: (p) => <span><Enlace href={`/mayorista/pedidos/${p.codigo}`} className="fila-link">{clienteDe(p.clienteId)}</Enlace><small>{t("Pedido {n}", { n: p.codigo })}</small></span> },
                { titulo: t("Entró"), celda: (p) => momento(p.cuando) },
                { titulo: t("Estado"), celda: (p) => <Estado tono={ESTADOS[p.estado].tono}>{t(ESTADOS[p.estado].nombre)}</Estado> },
                { titulo: t("Pago"), celda: (p) => (p.estado === "cancelado" ? "" : p.pagado ? <Estado tono="bien">{t("Pagado")}</Estado> : <Estado tono="neutro">{t("Sin cobrar")}</Estado>) },
                { titulo: t("Factura"), movil: "oculta", celda: (p) => p.factura || <span className="suave">{t("Sin factura")}</span> },
                { titulo: t("Total"), numero: true, celda: (p) => <b>{plata(totalDe(p))}</b> },
              ]}
            />
          )}
        </>
      )}
    </>
  );
}
