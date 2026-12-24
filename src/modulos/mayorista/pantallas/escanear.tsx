"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Esmalte } from "@/base/diseno/icono.tsx";
import { Boton, BotonEnlace, Encabezado, Estado, Ficha, Pestanias, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { FotoProducto } from "../envase.tsx";
import { useMayorista } from "../estado.tsx";
import { controlar, enPesos } from "../logica.ts";
import { Lector } from "../lector.tsx";
import type { Producto } from "../tipos.ts";

const PRIMEROS = 4;

export function Escanear({ pedido }: { pedido?: string }) {
  const { t } = useTexto();
  const [modo, setModo] = useState(pedido ? "preparar" : "buscar");
  return (
    <>
      <Encabezado titulo={t("Escanear")} bajada={t("Con lector USB o Bluetooth, con la cámara del celular o con una foto del código.")} />
      <Pestanias nombre={t("Para qué")} valor={modo} alCambiar={setModo} lista={[{ id: "buscar", texto: t("Buscar") }, { id: "contar", texto: t("Contar stock") }, { id: "preparar", texto: t("Preparar pedido") }]} />
      {modo === "buscar" && <Buscar />}
      {modo === "contar" && <Contar />}
      {modo === "preparar" && <Preparar codigo={pedido} />}
    </>
  );
}

const ejemplosDe = (productos: Producto[]) => productos.filter((p) => p.codigo).slice(0, PRIMEROS).map((p) => ({ codigo: p.codigo, nombre: p.nombre }));

function Buscar() {
  const { t, plata, numero } = useTexto();
  const { empresa } = useSesion();
  const { productos, ponerStock } = useMayorista();
  const [leido, setLeido] = useState("");
  const producto = productos.find((p) => p.codigo === leido);
  return (
    <div className="dos">
      <Ficha><Lector ejemplos={[...ejemplosDe(productos), { codigo: "7790000000005", nombre: t("Uno que no está") }]} alLeer={(c) => { setLeido(c); return productos.some((p) => p.codigo === c); }} /></Ficha>
      <Ficha>
        {!leido ? <Vacio titulo={t("Esperando un código")}>{t("Al leerlo ves el producto, su precio y cuánto queda.")}</Vacio>
          : !producto ? (
            <Vacio titulo={t("Ese código no está en tu lista")} accion={<BotonEnlace href={`/mayorista/productos/nuevo-${leido}`} tipo="principal">{t("Crear el producto")}</BotonEnlace>}>{leido}</Vacio>
          ) : (
            <div className="encontrado">
              <FotoProducto producto={producto} className="grande" />
              <div>
                <h2>{producto.nombre}</h2>
                <p className="suave">{producto.presentacion}</p>
                <dl className="datos">
                  <dt>{t("Mayorista")}</dt><dd>{plata(enPesos(producto, empresa.dolar))}</dd>
                  <dt>{t("Público")}</dt><dd>{producto.precioPublico ? plata(producto.precioPublico) : t("Sin cargar")}</dd>
                  <dt>Stock</dt><dd>{producto.stock === null ? t("No se controla") : numero(producto.stock)}</dd>
                </dl>
                <div className="acciones">
                  {producto.stock !== null && <Boton icono="menos" aria-label={t("Uno menos")} disabled={!producto.stock} onClick={() => ponerStock({ [producto.id]: producto.stock! - 1 }, "Ajuste con escáner")}>1</Boton>}
                  {producto.stock !== null && <Boton icono="mas" aria-label={t("Uno más")} onClick={() => ponerStock({ [producto.id]: producto.stock! + 1 }, "Ajuste con escáner")}>1</Boton>}
                  <BotonEnlace href={`/mayorista/productos/${producto.id}`} icono="editar">{t("Editar")}</BotonEnlace>
                </div>
              </div>
            </div>
          )}
      </Ficha>
    </div>
  );
}

function Contar() {
  const { t, numero, cuantos } = useTexto();
  const avisar = useAviso();
  const { productos, ponerStock } = useMayorista();
  const [conteo, setConteo] = useState<Record<string, number>>({});
  const [desconocido, setDesconocido] = useState("");
  const filas = Object.keys(conteo).reverse().flatMap((id) => productos.find((p) => p.id === id) ?? []);
  const sumar = (codigo: string) => {
    const p = productos.find((x) => x.codigo === codigo);
    setDesconocido(p ? "" : codigo);
    if (p) setConteo((c) => ({ ...c, [p.id]: (c[p.id] ?? 0) + 1 }));
    return Boolean(p);
  };
  return (
    <div className="dos">
      <Ficha>
        <Lector ejemplos={ejemplosDe(productos)} alLeer={sumar} />
        {desconocido && <p className="aviso con-aire">{t("El código {n} no está en tu lista y no se contó.", { n: desconocido })}</p>}
      </Ficha>
      <div>
        {filas.length === 0 ? <Ficha><Vacio titulo={t("Empezá a contar")}>{t("Cada lectura suma uno. Si hay muchos iguales, escribí la cantidad a mano.")}</Vacio></Ficha> : (
          <>
            <Tabla
              nombre={t("Conteo")}
              filas={filas}
              clave={(p) => p.id}
              columnas={[
                { titulo: t("Producto"), movil: "titulo", celda: (p) => <span className="con-marca"><FotoProducto producto={p} /><span><b>{p.nombre}</b><small>{p.presentacion}</small></span></span> },
                { titulo: t("Contaste"), numero: true, celda: (p) => <input className="angosto" inputMode="numeric" aria-label={t("Cantidad de {nombre}", { nombre: p.nombre })} value={conteo[p.id]} onChange={(e) => setConteo((c) => ({ ...c, [p.id]: Number(e.target.value.replace(/\D/g, "")) }))} /> },
                { titulo: t("Decía"), numero: true, celda: (p) => (p.stock === null ? "–" : numero(p.stock)) },
                { titulo: t("Diferencia"), numero: true, celda: (p) => { const d = conteo[p.id] - (p.stock ?? 0); return d === 0 ? <Estado tono="bien">{t("Igual")}</Estado> : <b className={d < 0 ? "baja" : "sube"}>{d > 0 ? "+" : "−"}{numero(Math.abs(d))}</b>; } },
              ]}
            />
            <div className="acciones al-final">
              <Boton onClick={() => setConteo({})}>{t("Empezar de nuevo")}</Boton>
              <Boton tipo="principal" onClick={() => { avisar(t("Se actualizó el stock de {n}", { n: cuantos(filas.length, "producto", "productos") }), ponerStock(conteo, "Conteo con escáner")); setConteo({}); }}>{t("Guardar el conteo")}</Boton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Preparar({ codigo }: { codigo?: string }) {
  const { t } = useTexto();
  const router = useRouter();
  const { pedidos, clientes, productos, cambiarPedido, moverPedido } = useMayorista();
  const abiertos = pedidos.filter((p) => p.estado === "nuevo" || p.estado === "confirmado");
  const [elegido, setElegido] = useState(codigo ?? abiertos[0]?.codigo);
  const [aviso, setAviso] = useState<{ tono: "bien" | "mal"; texto: string }>();
  const pedido = pedidos.find((p) => p.codigo === elegido);
  if (!pedido) return <Vacio titulo={t("No hay pedidos para preparar")}>{t("Los pedidos nuevos y confirmados aparecen acá.")}</Vacio>;
  const cliente = clientes.find((c) => c.id === pedido.clienteId);
  const completo = pedido.renglones.every((r) => (pedido.controlado[r.productoId] ?? 0) >= r.cantidad);

  const leer = (leido: string) => {
    const producto = productos.find((p) => p.codigo === leido);
    if (!producto) { setAviso({ tono: "mal", texto: t("El código {n} no está en tu lista.", { n: leido }) }); return false; }
    const { resultado, controlado } = controlar(pedido, producto.id);
    if (resultado === "bien") cambiarPedido(pedido.codigo, { controlado });
    const nombre = producto.nombre;
    setAviso(resultado === "bien" ? { tono: "bien", texto: t("{nombre}: va", { nombre }) } : { tono: "mal", texto: resultado === "sobra" ? t("{nombre}: ya estaban todos", { nombre }) : t("{nombre} no va en este pedido", { nombre }) });
    return resultado === "bien";
  };

  return (
    <div className="dos">
      <Ficha>
        <Lector alLeer={leer} ejemplos={pedido.renglones.flatMap((r) => { const p = productos.find((x) => x.id === r.productoId); return p ? [{ codigo: p.codigo, nombre: p.nombre }] : []; }).concat(ejemplosDe(productos.filter((p) => !pedido.renglones.some((r) => r.productoId === p.id))).slice(0, 1))} />
        {aviso && <p className={`aviso con-aire lectura ${aviso.tono}`} role="status">{aviso.texto}</p>}
      </Ficha>
      <Ficha
        titulo={cliente?.nombre}
        accion={<select className="angosto-2" aria-label={t("Pedido")} value={pedido.codigo} onChange={(e) => { setElegido(e.target.value); setAviso(undefined); }}>{[...new Set([pedido, ...abiertos])].map((p) => <option key={p.codigo} value={p.codigo}>{t("Pedido {n}", { n: p.codigo })}</option>)}</select>}
      >
        <ul className="control">
          {pedido.renglones.map((r) => {
            const van = pedido.controlado[r.productoId] ?? 0;
            const producto = productos.find((p) => p.id === r.productoId);
            return (
              <li key={r.productoId} data-listo={van >= r.cantidad || undefined}>
                {producto && <FotoProducto producto={producto} />}
                <span><b>{r.nombre}</b><i><i style={{ width: `${(van / r.cantidad) * 100}%` }} /></i></span>
                {van >= r.cantidad ? <Esmalte nombre="listo" color="agua" /> : <b className="num">{t("{van} de {total}", { van, total: r.cantidad })}</b>}
              </li>
            );
          })}
        </ul>
        <div className="acciones al-final">
          <BotonEnlace href={`/mayorista/pedidos/${pedido.codigo}`}>{t("Ver el pedido")}</BotonEnlace>
          {(pedido.estado === "nuevo" || pedido.estado === "confirmado") && <Boton tipo="principal" disabled={!completo} onClick={() => { moverPedido(pedido.codigo, "preparado"); router.push(`/mayorista/pedidos/${pedido.codigo}`); }}>{t("Marcar como preparado")}</Boton>}
        </div>
      </Ficha>
    </div>
  );
}
