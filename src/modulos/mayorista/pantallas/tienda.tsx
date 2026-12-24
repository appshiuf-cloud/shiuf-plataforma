"use client";

import { useState, type CSSProperties } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, BotonEnlace, Buscador, Campo, Estado, Filtros, Inicial, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide, cuantos, plata } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { DibujoEnvase } from "../envase.tsx";
import { useMayorista } from "../estado.tsx";
import { CAMINO, ESTADOS, cantidadPosible, disponible, faltaParaElMinimo, totales } from "../logica.ts";
import type { Producto } from "../tipos.ts";

function MarcoTienda({ children, seccion }: { children: React.ReactNode; seccion: "lista" | "pedidos" }) {
  const { empresa } = useSesion();
  const { comprador } = useMayorista();
  return (
    <div className="tienda" style={{ "--marca": empresa.color } as CSSProperties}>
      <Enlace href="/mayorista/pedidos" className="cinta-muestra"><Icono nombre="volver" tamano={16} />Volver al panel. Así ve la tienda {comprador ? comprador.nombre : "un cliente"}.</Enlace>
      <header className="tienda-cabeza">
        <Enlace href="/tienda" className="tienda-marca"><Inicial nombre={empresa.nombre} color={empresa.color} />{empresa.nombre}</Enlace>
        <nav aria-label="Tienda">
          <Enlace href="/tienda" aria-current={seccion === "lista" ? "page" : undefined}>Lista</Enlace>
          <Enlace href="/tienda/pedidos" aria-current={seccion === "pedidos" ? "page" : undefined}>Mis pedidos</Enlace>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="tienda-pie">Hecho con <img src="/marca/shiuf-tinta.svg" alt="SHIUF" width={62} height={20} /></footer>
    </div>
  );
}

function Cantidad({ producto, valor, alCambiar }: { producto: Producto; valor: number; alCambiar: (n: number) => void }) {
  const poner = (n: number) => alCambiar(cantidadPosible(producto, n));
  if (!disponible(producto)) return <Estado tono="neutro">Agotado</Estado>;
  if (valor === 0) return <button type="button" className="sumar" onClick={() => poner(1)}>Sumar<span className="oculto"> {producto.nombre}</span></button>;
  return (
    <div className="cantidad" role="group" aria-label={`Cantidad de ${producto.nombre}`}>
      <button type="button" onClick={() => poner(valor - 1)} aria-label="Uno menos"><Icono nombre="menos" tamano={18} /></button>
      <input inputMode="numeric" value={valor} onChange={(e) => poner(Number(e.target.value))} aria-label="Cantidad" />
      <button type="button" onClick={() => poner(valor + 1)} aria-label="Uno más" disabled={producto.stock === valor}><Icono nombre="mas" tamano={18} /></button>
    </div>
  );
}

export function Tienda() {
  const { empresa } = useSesion();
  const { productos, comprador, enviarPedido } = useMayorista();
  const [carrito, setCarrito] = useState<Record<string, number>>({});
  const [rubro, setRubro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [entrega, setEntrega] = useState(empresa.entregas[0] ?? "");
  const [abierto, setAbierto] = useState(false);
  const [enviado, setEnviado] = useState<string>();

  const enVenta = productos.filter((p) => p.visible);
  const rubros = [...new Set(enVenta.map((p) => p.rubro))];
  const visibles = enVenta.filter((p) => (rubro === "todos" || p.rubro === rubro) && coincide(p.nombre, busqueda));
  const renglones = enVenta
    .filter((p) => carrito[p.id])
    .map((p) => ({ productoId: p.id, nombre: `${p.nombre}, ${p.presentacion}`, precio: p.precio, cantidad: carrito[p.id] }));
  const descuento = comprador?.descuento ?? 0;
  const { subtotal, rebaja, total } = totales(renglones, descuento);
  const falta = faltaParaElMinimo(total, empresa.compraMinima);
  const avance = empresa.compraMinima ? Math.min(100, (total / empresa.compraMinima) * 100) : 100;
  const poner = (id: string, n: number) => setCarrito((c) => ({ ...c, [id]: n }));

  if (enviado) {
    return (
      <MarcoTienda seccion="lista">
        <Vacio titulo={`Pedido ${enviado} enviado`} accion={<div className="acciones"><Boton onClick={() => setEnviado(undefined)}>Volver a la lista</Boton><BotonEnlace href="/tienda/pedidos" tipo="principal">Seguir mi pedido</BotonEnlace></div>}>
          {empresa.nombre} lo tiene que confirmar. Vas a ver el estado en Mis pedidos.
        </Vacio>
      </MarcoTienda>
    );
  }

  return (
    <MarcoTienda seccion="lista">
      {enVenta.length === 0 ? (
        <Vacio titulo="Estamos preparando la lista">Volvé en unos días: {empresa.nombre} todavía no publicó productos.</Vacio>
      ) : (
        <div className="tienda-cuerpo">
          <div>
            <div className="tienda-titulo">
              <h1>Lista mayorista</h1>
              {comprador && descuento > 0 && <p>{comprador.nombre} compra con {descuento} % menos.</p>}
            </div>
            <div className="barra">
              <Filtros nombre="Rubro" valor={rubro} alCambiar={setRubro} opciones={[{ id: "todos", texto: "Todo" }, ...rubros.map((r) => ({ id: r, texto: r }))]} />
              <Buscador valor={busqueda} alCambiar={setBusqueda} texto="Buscar en la lista" />
            </div>
            {visibles.length === 0 && <Vacio titulo="No lo encontramos">Probá con otra palabra o mirá todos los rubros.</Vacio>}
            <ul className="lista-productos">
              {visibles.map((p) => (
                <li key={p.id} className={carrito[p.id] ? "elegido" : disponible(p) ? undefined : "agotado"}>
                  <DibujoEnvase envase={p.envase} tinte={p.tinte} />
                  <span className="nombre"><b>{p.nombre}</b><small>{p.presentacion}{p.stock !== null && p.stock > 0 && p.stock <= 10 ? `. Quedan ${p.stock}` : ""}</small></span>
                  <b className="precio">{plata(p.precio, empresa.moneda)}</b>
                  <Cantidad producto={p} valor={carrito[p.id] ?? 0} alCambiar={(n) => poner(p.id, n)} />
                </li>
              ))}
            </ul>
          </div>

          <aside className={`carrito ${abierto ? "abierto" : ""}`} aria-label="Tu pedido">
            <button type="button" className="carrito-tirador" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
              <span>{renglones.length ? cuantos(renglones.length, "producto", "productos") : "Tu pedido"}</span>
              <b>{plata(total, empresa.moneda)}</b>
            </button>
            <div className="carrito-cuerpo">
              <h2>Tu pedido</h2>
              {renglones.length === 0 ? (
                <p className="suave">Sumá productos de la lista y acá ves el total.</p>
              ) : (
                <>
                  <ul className="renglones">
                    {renglones.map((r) => (
                      <li key={r.productoId}><b>{r.cantidad}</b><span>{r.nombre}</span><span className="num">{plata(r.precio * r.cantidad, empresa.moneda)}</span></li>
                    ))}
                  </ul>
                  <dl className="cuenta">
                    {rebaja > 0 && (<><dt>Subtotal</dt><dd>{plata(subtotal, empresa.moneda)}</dd><dt>Tu descuento</dt><dd>− {plata(rebaja, empresa.moneda)}</dd></>)}
                    <dt className="total">Total</dt><dd className="total">{plata(total, empresa.moneda)}</dd>
                  </dl>
                  {empresa.entregas.length > 0 && (
                    <Campo etiqueta="Cómo lo recibís">
                      <select value={entrega} onChange={(e) => setEntrega(e.target.value)}>{empresa.entregas.map((x) => <option key={x}>{x}</option>)}</select>
                    </Campo>
                  )}
                </>
              )}
              {empresa.compraMinima > 0 && (
                <div className="minimo">
                  <div><i style={{ width: `${avance}%` }} /></div>
                  <small>{falta ? `Te faltan ${plata(falta, empresa.moneda)} para la compra mínima.` : "Llegaste a la compra mínima."}</small>
                </div>
              )}
              <button
                type="button"
                className="enviar"
                disabled={!renglones.length || falta > 0 || !comprador}
                onClick={() => { setEnviado(enviarPedido({ clienteId: comprador!.id, entrega, renglones, descuento })); setCarrito({}); setAbierto(false); }}
              >
                Enviar mi pedido
              </button>
              {!comprador && <small className="suave">Para probar el envío, aprobá un cliente en el panel.</small>}
            </div>
          </aside>
        </div>
      )}
    </MarcoTienda>
  );
}

export function MisPedidos() {
  const { empresa } = useSesion();
  const { pedidos, comprador } = useMayorista();
  const mios = pedidos.filter((p) => p.clienteId === comprador?.id);
  return (
    <MarcoTienda seccion="pedidos">
      <div className="tienda-titulo"><h1>Mis pedidos</h1></div>
      {mios.length === 0 ? (
        <Vacio titulo="Todavía no pediste nada" accion={<BotonEnlace href="/tienda">Ver la lista</BotonEnlace>}>Tus pedidos y su estado aparecen acá.</Vacio>
      ) : (
        <ul className="mis-pedidos">
          {mios.map((p) => {
            const paso = CAMINO.indexOf(p.estado);
            return (
              <li key={p.codigo} className="ficha">
                <div className="ficha-titulo"><h2>Pedido {p.codigo}</h2><b>{plata(totales(p.renglones, p.descuento).total, empresa.moneda)}</b></div>
                <p className="suave">{p.cuando}. {p.renglones.map((r) => `${r.cantidad} ${r.nombre.split(",")[0].toLowerCase()}`).join(", ")}.</p>
                {paso < 0 ? <Estado tono="neutro">Cancelado</Estado> : (
                  <ol className="camino chico">{CAMINO.map((id, i) => <li key={id} className={i < paso ? "hecho" : i === paso ? "actual" : undefined} aria-current={i === paso ? "step" : undefined}>{ESTADOS[id].nombre}</li>)}</ol>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </MarcoTienda>
  );
}
