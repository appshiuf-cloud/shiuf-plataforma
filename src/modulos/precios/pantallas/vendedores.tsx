"use client";

import { useState } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { BotonEnlace, Encabezado, Estado, Ficha, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { cuantos, plata } from "@/base/formato.ts";
import { usePrecios } from "../estado.tsx";
import { Linea } from "../graficos.tsx";
import { diferencia, textoDiferencia } from "../logica.ts";
import { SinProductos } from "./resumen.tsx";

export function Vendedores() {
  const { vendedores, publicaciones, alertas } = usePrecios();
  if (vendedores.length === 0) return <SinProductos />;
  const filas = vendedores
    .map((v) => ({ ...v, publica: publicaciones.filter((p) => p.vendedorId === v.id).length, abajo: alertas.filter((a) => a.vendedorId === v.id) }))
    .sort((a, b) => b.abajo.length - a.abajo.length);
  return (
    <>
      <Encabezado titulo="Vendedores" bajada={`${cuantos(filas.filter((v) => v.abajo.length).length, "vendedor está", "vendedores están")} por debajo de tu precio, sobre ${filas.length}.`} />
      <Tabla
        nombre="Vendedores"
        filas={filas}
        clave={(v) => v.id}
        columnas={[
          { titulo: "Vendedor", movil: "titulo", celda: (v) => <span><Enlace href={`/precios/vendedores/${v.id}`} className="fila-link">{v.nombre}</Enlace><small>{v.localidad}</small></span> },
          { titulo: "Publica", celda: (v) => cuantos(v.publica, "producto", "productos") },
          { titulo: "Situación", celda: (v) => (v.abajo.length ? <Estado tono="mal">{v.abajo.length} por debajo</Estado> : <Estado tono="bien">Respeta el precio</Estado>) },
          { titulo: "Su precio más bajo", numero: true, celda: (v) => (v.abajo[0] ? <span className="mal-texto">{textoDiferencia(v.abajo[0].diferencia)}</span> : <span className="suave">Al día</span>) },
        ]}
      />
    </>
  );
}

export function DetalleVendedor({ id }: { id: string }) {
  const { vendedorDe, publicaciones, productos, alertas } = usePrecios();
  const vendedor = vendedorDe(id);
  const suyas = publicaciones.filter((p) => p.vendedorId === id);
  const abajo = alertas.filter((a) => a.vendedorId === id);
  const [elegida, setElegida] = useState(abajo[0]?.id ?? suyas[0]?.id);
  const publicacion = suyas.find((p) => p.id === elegida) ?? suyas[0];
  const minimoDe = (productoId: string) => productos.find((p) => p.id === productoId)?.minimo ?? 0;
  const nombreDe = (productoId: string) => productos.find((p) => p.id === productoId)?.nombre ?? "Producto";

  if (!vendedor || !publicacion) {
    return <Vacio titulo="No encontramos ese vendedor" accion={<BotonEnlace href="/precios/vendedores" icono="volver">Ver vendedores</BotonEnlace>}>Puede ser de otra empresa o no publicar más.</Vacio>;
  }

  const minimo = minimoDe(publicacion.productoId);
  const [primero, ultimo] = [publicacion.historia[0], publicacion.precio];

  return (
    <>
      <Encabezado
        titulo={vendedor.nombre}
        bajada={abajo.length ? `${vendedor.localidad}. Tiene ${cuantos(abajo.length, "publicación", "publicaciones")} por debajo de tu precio.` : `${vendedor.localidad}. Respeta tu precio en todo lo que publica.`}
        volver={{ ruta: "/precios/vendedores", texto: "Vendedores" }}
      />
      <Ficha>
        <Filtros nombre="Publicación" valor={publicacion.id} alCambiar={setElegida} opciones={suyas.map((p) => ({ id: p.id, texto: nombreDe(p.productoId).split(",")[0] }))} />
        <div className="grafico-precio">
          <div>
            <p className="cifra">{plata(ultimo)}</p>
            <p>{ultimo < minimo ? <span className="mal-texto">{textoDiferencia(diferencia(ultimo, minimo))} que tu mínimo</span> : "Dentro de tu precio"}</p>
            <dl className="datos">
              <dt>Tu mínimo</dt><dd>{plata(minimo)}</dd>
              <dt>Hace siete días</dt><dd>{plata(primero)}</dd>
              <dt>Pago</dt><dd>{publicacion.cuotas}</dd>
              <dt>Así desde</dt><dd>{publicacion.desde.toLowerCase()}</dd>
            </dl>
          </div>
          <figure>
            <Linea historia={publicacion.historia} minimo={minimo} />
            <figcaption><span>Hace siete días</span><span className="leyenda-minimo">Tu mínimo</span><span>Hoy</span></figcaption>
          </figure>
        </div>
      </Ficha>
    </>
  );
}
