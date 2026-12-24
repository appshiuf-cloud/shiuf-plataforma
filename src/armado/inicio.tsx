"use client";

import { useSyncExternalStore, type PointerEvent } from "react";
import { Barras } from "@/base/diseno/barras.tsx";
import { Cohete } from "@/base/diseno/cohete.tsx";
import { Contador } from "@/base/diseno/contador.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Signo, Icono, type Color, type NombreIcono } from "@/base/diseno/icono.tsx";
import { BotonEnlace, Estado, Ficha, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { FotoProducto } from "@/modulos/mayorista/portada.tsx";
import { useMayorista } from "@/modulos/mayorista/estado.tsx";
import { VENTAS_SEMANA } from "@/modulos/mayorista/ejemplo.ts";
import { deudaDe, masPedidos, quedaPoco, totalDe } from "@/modulos/mayorista/logica.ts";
import { usePrecios } from "@/modulos/precios/estado.tsx";

const sinCambios = () => () => {};

/** La luz del vidrio sigue al puntero. Va por CSS: no vuelve a dibujar la pantalla. */
function moverLuz(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const vidrio = (e.target as HTMLElement).closest<HTMLElement>(".vidrio, .ficha");
  if (!vidrio) return;
  const caja = vidrio.getBoundingClientRect();
  vidrio.style.setProperty("--luz-x", `${e.clientX - caja.left}px`);
  vidrio.style.setProperty("--luz-y", `${e.clientY - caja.top}px`);
}

/** De día o al atardecer. En modo oscuro siempre es de noche. */
const useAtardecer = () => useSyncExternalStore(sinCambios, () => new Date().getHours(), () => 12) >= 17;

type Tarea = { id: string; titulo: string; detalle: string; ruta: string; icono: NombreIcono; color: Color };

export function Inicio() {
  const { t, plata, cuantos, momento, numero } = useTexto();
  const atardecer = useAtardecer();
  const { empresa } = useSesion();
  const { pedidos, productos, clientes } = useMayorista();
  const { alertas } = usePrecios();
  const vende = empresa.modulos.includes("mayorista");
  const vigila = empresa.modulos.includes("precios");

  const nuevos = vende ? pedidos.filter((p) => p.estado === "nuevo") : [];
  const paraPreparar = vende ? pedidos.filter((p) => p.estado === "confirmado") : [];
  const reponer = vende ? productos.filter((p) => p.stock === 0 || quedaPoco(p)) : [];
  const esperan = vende ? clientes.filter((c) => !c.aprobado) : [];
  const sinAvisar = vigila ? alertas.filter((a) => !a.avisada) : [];
  const clienteDe = (id: string) => clientes.find((c) => c.id === id)?.nombre ?? "";

  const tareas: Tarea[] = [
    ...nuevos.map((p): Tarea => ({ id: p.codigo, titulo: t("Confirmar el pedido de {cliente}", { cliente: clienteDe(p.clienteId) }), detalle: `${momento(p.cuando)}. ${plata(totalDe(p))}`, ruta: `/mayorista/pedidos/${p.codigo}`, icono: "pedidos", color: "violeta" })),
    ...paraPreparar.map((p): Tarea => ({ id: `prep-${p.codigo}`, titulo: t("Preparar el pedido de {cliente}", { cliente: clienteDe(p.clienteId) }), detalle: t("Con el escáner controlás que no falte nada"), ruta: `/mayorista/escanear/${p.codigo}`, icono: "escaner", color: "azul" })),
    ...(sinAvisar.length ? [{ id: "alertas", titulo: t("Avisar por {n}", { n: cuantos(sinAvisar.length, "precio bajo", "precios bajos") }), detalle: t("Venden tus productos por debajo de tu mínimo"), ruta: "/precios/alertas", icono: "alertas", color: "celeste" } satisfies Tarea] : []),
    ...esperan.map((c): Tarea => ({ id: c.id, titulo: t("Darle acceso a {cliente}", { cliente: c.nombre }), detalle: t("Pidió ver tu lista desde {lugar}", { lugar: c.localidad }), ruta: `/mayorista/clientes/${c.id}`, icono: "clientes", color: "agua" })),
  ];
  const nuevaDelTodo = vende ? productos.length === 0 && pedidos.length === 0 : !vigila;
  const conVentas = empresa.id === "anden" && vende;
  const semana = VENTAS_SEMANA.reduce((s, d) => s + d.monto, 0);
  const anterior = VENTAS_SEMANA.reduce((s, d) => s + d.antes, 0);
  const top = masPedidos(pedidos);

  return (
    <div className="tablero" onPointerMove={moverLuz}>
      <div className={`cielo-fondo ${atardecer ? "c-atardecer" : "c-dia"}`} aria-hidden="true">
        <span className="estrellas" />
        <Cohete />
      </div>
      <section className="cielo">
        <div className="cielo-texto">
          <h1>
            {nuevaDelTodo ? <>{t("{empresa} ya tiene su lugar.", { empresa: empresa.nombre })} <span className="cristal">{t("Falta tu lista.")}</span></>
              : nuevos.length ? <>{cuantos(nuevos.length, "pedido nuevo", "pedidos nuevos")}. <span className="cristal">{nuevos.length === 1 ? t("Listo para confirmar.") : t("Listos para confirmar.")}</span></>
                : <>{t("Todo confirmado.")} <span className="cristal">{t("Seguí vendiendo.")}</span></>}
          </h1>
          <div className="acciones">
            {nuevaDelTodo ? <BotonEnlace href={vende ? "/mayorista/productos/nuevo" : "/ajustes"} tipo="principal">{vende ? t("Cargar mi primer producto") : t("Elegir mis módulos")}</BotonEnlace>
              : nuevos.length > 0 && <BotonEnlace href="/mayorista/pedidos" tipo="principal">{t("Ver los pedidos")}</BotonEnlace>}
            {vende && <BotonEnlace href={nuevaDelTodo ? "/mayorista/importar" : "/mayorista/escanear"} icono={nuevaDelTodo ? "excel" : "escaner"}>{nuevaDelTodo ? t("Importar desde Excel") : t("Escanear")}</BotonEnlace>}
          </div>
        </div>
        {vende && !nuevaDelTodo && (
          <dl>
            <div className="vidrio"><dt>{t("Por confirmar")}</dt><dd><Contador valor={nuevos.reduce((s, p) => s + totalDe(p), 0)} formato={plata} /></dd></div>
            <div className="vidrio"><dt>{t("Te deben")}</dt><dd><Contador valor={deudaDe(pedidos)} formato={plata} /></dd></div>
            <div className="vidrio"><dt>{vigila ? t("Precios por debajo") : t("Productos en lista")}</dt><dd><Contador valor={vigila ? alertas.length : productos.length} formato={numero} /></dd></div>
          </dl>
        )}
      </section>

      <div className="dos ancha-izquierda">
        <Ficha titulo={t("Para resolver hoy")}>
          {tareas.length === 0 ? (
            <Vacio titulo={t("Nada pendiente")}>{t("Cuando algo necesite una decisión tuya, aparece acá.")}</Vacio>
          ) : (
            <ul className="enlaces pastillas">
              {tareas.map((x) => (
                <li key={x.id}>
                  <Enlace href={x.ruta}>
                    <Signo nombre={x.icono} color={x.color} />
                    <span><b>{x.titulo}</b><small>{x.detalle}</small></span>
                    <Icono nombre="flecha" tamano={18} />
                  </Enlace>
                </li>
              ))}
            </ul>
          )}
        </Ficha>
        {conVentas && (
          <Ficha titulo={t("Ventas de la semana")} accion={<small>{t("En miles de pesos")}</small>}>
            <p className="cifra-chica"><b><Contador valor={semana * 1000} formato={plata} /></b> <Estado tono="bien" flecha="sube">{t("{n} % más que la anterior", { n: Math.round((semana / anterior - 1) * 100) })}</Estado></p>
            <Barras nombre={t("Ventas por día en miles de pesos, contra la semana anterior")} datos={VENTAS_SEMANA.map((d) => ({ etiqueta: t(d.dia), valor: d.monto, antes: d.antes, texto: numero(d.monto) }))} leyenda={[t("Esta semana"), t("La anterior")]} />
          </Ficha>
        )}
        {vende && top.length > 0 && (
          <Ficha titulo={t("Lo más pedido")} accion={<small>{t("En bultos")}</small>}>
            <ul className="vidriera">
              {top.map((x) => {
                const producto = productos.find((p) => p.id === x.productoId);
                return (
                  <li key={x.productoId}>
                    <Enlace href={`/mayorista/productos/${x.productoId}`}>
                      {producto && <FotoProducto producto={producto} />}
                      <span><b>{x.nombre.split(",")[0]}</b><b className="num">{numero(x.cantidad)}</b></span>
                    </Enlace>
                  </li>
                );
              })}
            </ul>
          </Ficha>
        )}
        {reponer.length > 0 && (
          <Ficha titulo={t("Para reponer")}>
            <ul className="enlaces pastillas">
              {reponer.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Enlace href={`/mayorista/productos/${p.id}`}>
                    <FotoProducto producto={p} />
                    <span><b>{p.nombre}</b><small>{p.presentacion}</small></span>
                    <Estado tono={p.stock ? "espera" : "mal"}>{p.stock ? t("Quedan {n}", { n: p.stock }) : t("Agotado")}</Estado>
                  </Enlace>
                </li>
              ))}
            </ul>
          </Ficha>
        )}
      </div>
    </div>
  );
}
