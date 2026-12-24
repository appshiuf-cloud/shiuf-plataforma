"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { crearAlmacen } from "@/base/almacen.ts";
import { Apariencia } from "@/base/diseno/apariencia.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, BotonEnlace, Buscador, Campo, Dialogo, Estado, Filtros, Inicial, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { FotoProducto } from "../portada.tsx";
import { useMayorista } from "../estado.tsx";
import { CAMINO, ESTADOS, cantidadPosible, disponible, enLaLista, enPesos, faltaParaElMinimo, quedaPoco, totalDe, totales } from "../logica.ts";
import type { Pedido, Producto } from "../tipos.ts";
import { Cuenta } from "./renglones.tsx";

/** Lo que el cliente deja elegido: sigue ahí si cierra y vuelve. Por empresa. */
const almacen = {
  carritos: crearAlmacen<Record<string, Record<string, number>>>("carritos", {}),
  favoritos: crearAlmacen<string[]>("favoritos", ["yerba", "cafe"]),
  vista: crearAlmacen<"tarjetas" | "lista">("vista-tienda", "tarjetas"),
};

function useCarrito() {
  const { empresa } = useSesion();
  const [carritos, setCarritos] = almacen.carritos.useValor();
  return [carritos[empresa.id] ?? {}, (cambio: Record<string, number>) => setCarritos((c) => ({ ...c, [empresa.id]: cambio }))] as const;
}

function MarcoTienda({ children, seccion }: { children: ReactNode; seccion: "lista" | "pedidos" }) {
  const { t } = useTexto();
  const { empresa } = useSesion();
  const { comprador } = useMayorista();
  return (
    <div className="tienda" style={{ "--marca": empresa.color } as CSSProperties}>
      <Enlace href="/mayorista/pedidos" className="cinta-muestra"><Icono nombre="volver" tamano={16} />{t("Volver al panel. Así ve la tienda {cliente}.", { cliente: comprador?.nombre ?? t("un cliente") })}</Enlace>
      <header className="tienda-cabeza">
        <Enlace href="/tienda" className="tienda-marca"><Inicial nombre={empresa.nombre} color={empresa.color} />{empresa.nombre}</Enlace>
        <nav aria-label={t("Tienda")}>
          <Enlace href="/tienda" aria-current={seccion === "lista" ? "page" : undefined}>{t("Lista")}</Enlace>
          <Enlace href="/tienda/pedidos" aria-current={seccion === "pedidos" ? "page" : undefined}>{t("Mis pedidos")}</Enlace>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="tienda-pie"><span>{t("Hecho con")} <i className="logo chico-logo" role="img" aria-label="SHIUF" /></span><Apariencia /></footer>
    </div>
  );
}

function Cantidad({ producto, valor, alCambiar }: { producto: Producto; valor: number; alCambiar: (n: number) => void }) {
  const { t } = useTexto();
  const poner = (n: number) => alCambiar(cantidadPosible(producto, n));
  if (!disponible(producto)) return <Estado tono="neutro">{t("Agotado")}</Estado>;
  if (valor === 0) return <button type="button" className="sumar" onClick={() => poner(1)}>{t("Sumar")}<span className="oculto"> {producto.nombre}</span></button>;
  return (
    <div className="cantidad" role="group" aria-label={t("Cantidad de {nombre}", { nombre: producto.nombre })}>
      <button type="button" onClick={() => poner(valor - 1)} aria-label={t("Uno menos")}><Icono nombre="menos" tamano={18} /></button>
      <input inputMode="numeric" value={valor} onChange={(e) => poner(Number(e.target.value))} aria-label={t("Cantidad")} />
      <button type="button" onClick={() => poner(valor + 1)} aria-label={t("Uno más")} disabled={producto.stock === valor}><Icono nombre="mas" tamano={18} /></button>
    </div>
  );
}

export function Tienda() {
  const { t, plata, cuantos } = useTexto();
  const { empresa } = useSesion();
  const { productos, pedidos, comprador, crearPedido } = useMayorista();
  const [carrito, setCarrito] = useCarrito();
  const [favoritos, setFavoritos] = almacen.favoritos.useValor();
  const [vista, setVista] = almacen.vista.useValor();
  const [rubro, setRubro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [conStock, setConStock] = useState(false);
  const [entrega, setEntrega] = useState(empresa.entregas[0] ?? "");
  const [abierto, setAbierto] = useState(false);
  const [enviado, setEnviado] = useState<string>();
  const [detalle, setDetalle] = useState<Producto>();

  const enVenta = productos.filter(enLaLista);
  const rubros = [...new Set(enVenta.map((p) => p.rubro).filter(Boolean))];
  const visibles = enVenta
    .filter((p) => rubro === "todos" || (rubro === "favoritos" ? favoritos.includes(p.id) : p.rubro === rubro))
    .filter((p) => (!conStock || disponible(p)) && coincide(`${p.nombre} ${p.marca}`, busqueda))
    .sort((a, b) => Number(b.destacado) - Number(a.destacado));
  const renglones = enVenta.filter((p) => carrito[p.id]).map((p) => ({ productoId: p.id, nombre: `${p.nombre}, ${p.presentacion}`, precio: enPesos(p, empresa.dolar), cantidad: cantidadPosible(p, carrito[p.id]) })).filter((r) => r.cantidad);
  const descuento = comprador?.descuento ?? 0;
  const cuenta = totales(renglones, descuento);
  const falta = faltaParaElMinimo(cuenta.total, empresa.compraMinima);
  const avance = empresa.compraMinima ? Math.min(100, (cuenta.total / empresa.compraMinima) * 100) : 100;
  const poner = (id: string, n: number) => setCarrito({ ...carrito, [id]: n });
  const ultimo = pedidos.find((p) => p.clienteId === comprador?.id && p.estado !== "cancelado");

  if (enviado) {
    return (
      <MarcoTienda seccion="lista">
        <Vacio titulo={t("Pedido {n} enviado", { n: enviado })} accion={<div className="acciones"><Boton onClick={() => setEnviado(undefined)}>{t("Volver a la lista")}</Boton><BotonEnlace href="/tienda/pedidos" tipo="principal">{t("Seguir mi pedido")}</BotonEnlace></div>}>
          {t("{empresa} lo tiene que confirmar. Vas a ver el estado en Mis pedidos.", { empresa: empresa.nombre })}
        </Vacio>
      </MarcoTienda>
    );
  }

  const favorito = (p: Producto) => (
    <button type="button" className="favorito" aria-pressed={favoritos.includes(p.id)} aria-label={t("Favorito: {nombre}", { nombre: p.nombre })} onClick={() => setFavoritos((f) => (f.includes(p.id) ? f.filter((x) => x !== p.id) : [...f, p.id]))}><Icono nombre="corazon" /></button>
  );
  const marcaDe = (p: Producto) => (p.nuevo ? t("Nuevo") : p.destacado ? t("Destacado") : "");

  return (
    <MarcoTienda seccion="lista">
      {enVenta.length === 0 ? (
        <Vacio titulo={t("Estamos preparando la lista")}>{t("Volvé en unos días: {empresa} todavía no publicó productos.", { empresa: empresa.nombre })}</Vacio>
      ) : (
        <div className="tienda-cuerpo">
          <div>
            <div className="tienda-titulo">
              <h1>{t("Lista mayorista")}</h1>
              {comprador && descuento > 0 && <p>{t("{cliente} compra con {n} % menos.", { cliente: comprador.nombre, n: descuento })}</p>}
            </div>
            {ultimo && renglones.length === 0 && (
              <div className="repetir">
                <Icono nombre="repetir" />
                <span><b>{t("¿Lo mismo que la última vez?")}</b><small>{ultimo.renglones.map((r) => `${r.cantidad} ${r.nombre.split(",")[0].toLowerCase()}`).join(", ")}</small></span>
                <Boton onClick={() => setCarrito(repetir(ultimo, enVenta))}>{t("Repetir pedido")}</Boton>
              </div>
            )}
            <div className="barra">
              <Filtros nombre={t("Rubro")} valor={rubro} alCambiar={setRubro} opciones={[{ id: "todos", texto: t("Todo") }, { id: "favoritos", texto: t("Favoritos") }, ...rubros.map((r) => ({ id: r, texto: r }))]} />
              <div className="barra-derecha">
                <Buscador valor={busqueda} alCambiar={setBusqueda} texto={t("Buscar en la lista")} />
                <button type="button" className="redondo" title={vista === "lista" ? t("Ver con fotos") : t("Ver como lista")} aria-label={vista === "lista" ? t("Ver con fotos") : t("Ver como lista")} onClick={() => setVista(vista === "lista" ? "tarjetas" : "lista")}><Icono nombre={vista === "lista" ? "tarjetas" : "menu"} /></button>
              </div>
            </div>
            <label className="solo-stock"><input type="checkbox" checked={conStock} onChange={(e) => setConStock(e.target.checked)} />{t("Solo lo que hay en stock")}</label>
            {visibles.length === 0 && <Vacio titulo={t("No lo encontramos")}>{t("Probá con otra palabra o mirá todos los rubros.")}</Vacio>}
            <ul className={vista === "lista" ? "lista-productos" : "tarjetas-productos"}>
              {visibles.map((p) => (
                <li key={p.id} className={carrito[p.id] ? "elegido" : disponible(p) ? undefined : "agotado"}>
                  <button type="button" className="abrir-foto" aria-label={t("Ver {nombre}", { nombre: p.nombre })} onClick={() => setDetalle(p)}><FotoProducto producto={p} />{marcaDe(p) && <i className="marca-chica llama">{marcaDe(p)}</i>}</button>
                  <span className="nombre"><b>{p.nombre}</b><small>{p.presentacion}{quedaPoco(p) && `. ${t("Quedan {n}", { n: p.stock! })}`}</small></span>
                  <b className="precio">{plata(enPesos(p, empresa.dolar))}</b>
                  <Cantidad producto={p} valor={carrito[p.id] ?? 0} alCambiar={(n) => poner(p.id, n)} />
                  {favorito(p)}
                </li>
              ))}
            </ul>
          </div>

          <aside className={`carrito ${abierto ? "abierto" : ""}`} aria-label={t("Tu pedido")}>
            <button type="button" className="carrito-tirador" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
              <span>{renglones.length ? cuantos(renglones.length, "producto", "productos") : t("Tu pedido")}</span>
              <b>{plata(cuenta.total)}</b>
            </button>
            <div className="carrito-cuerpo">
              <h2>{t("Tu pedido")}</h2>
              {renglones.length === 0 ? (
                <p className="suave">{t("Sumá productos de la lista y acá ves el total.")}</p>
              ) : (
                <>
                  <ul className="renglones">
                    {renglones.map((r) => <li key={r.productoId}><b>{r.cantidad}</b><span>{r.nombre}</span><span className="num">{plata(r.precio * r.cantidad)}</span></li>)}
                  </ul>
                  <Cuenta {...cuenta} descuento={descuento} />
                  <small>{empresa.ivaIncluido ? t("Los precios incluyen IVA.") : t("Los precios no incluyen IVA.")}</small>
                  {empresa.entregas.length > 0 && (
                    <Campo etiqueta={t("Cómo lo recibís")}>
                      <select value={entrega} onChange={(e) => setEntrega(e.target.value)}>{empresa.entregas.map((x) => <option key={x} value={x}>{t(x)}</option>)}</select>
                    </Campo>
                  )}
                </>
              )}
              {empresa.compraMinima > 0 && (
                <div className="minimo">
                  <div><i style={{ width: `${avance}%` }} /></div>
                  <small>{falta ? t("Te faltan {monto} para la compra mínima.", { monto: plata(falta) }) : t("Llegaste a la compra mínima.")}</small>
                </div>
              )}
              <button
                type="button"
                className="enviar"
                disabled={!renglones.length || falta > 0 || !comprador}
                onClick={() => { setEnviado(crearPedido({ clienteId: comprador!.id, entrega, renglones, descuento, nota: "" }, "Entró desde la tienda")); setCarrito({}); setAbierto(false); }}
              >
                {t("Enviar mi pedido")}
              </button>
              {!comprador && <small>{t("Para probar el envío, dale acceso a un cliente en el panel.")}</small>}
            </div>
          </aside>
        </div>
      )}
      {detalle && (
        <Dialogo titulo={detalle.nombre} ancho alCerrar={() => setDetalle(undefined)}>
          <div className="detalle-producto">
            <FotoProducto producto={detalle} />
            <div>
              <p className="suave">{[detalle.marca, detalle.presentacion].filter(Boolean).join(", ")}</p>
              <p className="cifra">{plata(enPesos(detalle, empresa.dolar))}</p>
              {descuento > 0 && <p className="sube">{t("Con tu descuento: {precio}", { precio: plata(enPesos(detalle, empresa.dolar) * (1 - descuento / 100)) })}</p>}
              {detalle.descripcion && <p>{detalle.descripcion}</p>}
              <Cantidad producto={detalle} valor={carrito[detalle.id] ?? 0} alCambiar={(n) => poner(detalle.id, n)} />
            </div>
          </div>
        </Dialogo>
      )}
    </MarcoTienda>
  );
}

/** Arma el carrito de un pedido anterior con lo que todavía se vende y hay. */
const repetir = (pedido: Pedido, enVenta: Producto[]) =>
  Object.fromEntries(pedido.renglones.flatMap((r) => { const p = enVenta.find((x) => x.id === r.productoId); return p ? [[p.id, cantidadPosible(p, r.cantidad)]] : []; }));

export function MisPedidos() {
  const { t, plata, momento } = useTexto();
  const { productos, pedidos, comprador } = useMayorista();
  const [, setCarrito] = useCarrito();
  const mios = pedidos.filter((p) => p.clienteId === comprador?.id);
  return (
    <MarcoTienda seccion="pedidos">
      <div className="tienda-titulo"><h1>{t("Mis pedidos")}</h1></div>
      {mios.length === 0 ? (
        <Vacio titulo={t("Todavía no pediste nada")} accion={<BotonEnlace href="/tienda">{t("Ver la lista")}</BotonEnlace>}>{t("Tus pedidos y su estado aparecen acá.")}</Vacio>
      ) : (
        <ul className="mis-pedidos">
          {mios.map((p) => {
            const paso = CAMINO.indexOf(p.estado);
            return (
              <li key={p.codigo} className="ficha">
                <div className="ficha-titulo"><h2>{t("Pedido {n}", { n: p.codigo })}</h2><b>{plata(totalDe(p))}</b></div>
                <p className="suave">{momento(p.cuando)}. {p.renglones.map((r) => `${r.cantidad} ${r.nombre.split(",")[0].toLowerCase()}`).join(", ")}.</p>
                {p.seguimiento && <p>{t("Seguimiento: {n}", { n: p.seguimiento })}</p>}
                {paso < 0 ? <Estado tono="neutro">{t("Cancelado")}</Estado> : (
                  <ol className="camino chico">{CAMINO.map((id, i) => <li key={id} className={i < paso ? "hecho" : i === paso ? "actual" : undefined} aria-current={i === paso ? "step" : undefined}>{t(ESTADOS[id].nombre)}</li>)}</ol>
                )}
                <div className="acciones al-final"><Enlace href="/tienda" className="boton suave" onClick={() => setCarrito(repetir(p, productos.filter(enLaLista)))}><Icono nombre="repetir" tamano={18} />{t("Repetir pedido")}</Enlace></div>
              </li>
            );
          })}
        </ul>
      )}
    </MarcoTienda>
  );
}
