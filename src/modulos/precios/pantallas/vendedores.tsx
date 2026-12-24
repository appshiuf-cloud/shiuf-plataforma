"use client";

import { useState } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { BotonEnlace, Encabezado, Estado, Ficha, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { usePrecios } from "../estado.tsx";
import { Linea } from "../graficos.tsx";
import { diferencia, textoDiferencia } from "../logica.ts";
import { SinProductos } from "./resumen.tsx";

export function Vendedores() {
  const { t, cuantos } = useTexto();
  const { vendedores, publicaciones, alertas } = usePrecios();
  if (vendedores.length === 0) return <SinProductos />;
  const filas = vendedores
    .map((v) => ({ ...v, publica: publicaciones.filter((p) => p.vendedorId === v.id).length, abajo: alertas.filter((a) => a.vendedorId === v.id) }))
    .sort((a, b) => b.abajo.length - a.abajo.length);
  return (
    <>
      <Encabezado titulo={t("Vendedores")} bajada={t("{n} por debajo de tu precio, sobre {total}.", { n: cuantos(filas.filter((v) => v.abajo.length).length, "vendedor está", "vendedores están"), total: filas.length })} />
      <Tabla
        nombre={t("Vendedores")}
        filas={filas}
        clave={(v) => v.id}
        columnas={[
          { titulo: t("Vendedor"), movil: "titulo", celda: (v) => <span><Enlace href={`/precios/vendedores/${v.id}`} className="fila-link">{v.nombre}</Enlace><small>{v.localidad}</small></span> },
          { titulo: t("Publica"), celda: (v) => cuantos(v.publica, "producto", "productos") },
          { titulo: t("Situación"), celda: (v) => (v.abajo.length ? <Estado tono="mal">{t("{n} por debajo", { n: v.abajo.length })}</Estado> : <Estado tono="bien">{t("Respeta el precio")}</Estado>) },
          { titulo: t("Su precio más bajo"), numero: true, celda: (v) => (v.abajo[0] ? <Estado tono="mal" flecha="baja">{textoDiferencia(v.abajo[0].diferencia, t)}</Estado> : <span className="suave">Al día</span>) },
        ]}
      />
    </>
  );
}

export function DetalleVendedor({ id }: { id: string }) {
  const { t, plata, cuantos, momento } = useTexto();
  const { vendedorDe, publicaciones, productos, alertas } = usePrecios();
  const vendedor = vendedorDe(id);
  const suyas = publicaciones.filter((p) => p.vendedorId === id);
  const abajo = alertas.filter((a) => a.vendedorId === id);
  const [elegida, setElegida] = useState(abajo[0]?.id ?? suyas[0]?.id);
  const publicacion = suyas.find((p) => p.id === elegida) ?? suyas[0];
  const minimoDe = (productoId: string) => productos.find((p) => p.id === productoId)?.minimo ?? 0;
  const nombreDe = (productoId: string) => productos.find((p) => p.id === productoId)?.nombre ?? "";

  if (!vendedor || !publicacion) {
    return <Vacio titulo={t("No encontramos ese vendedor")} accion={<BotonEnlace href="/precios/vendedores" icono="volver">{t("Ver vendedores")}</BotonEnlace>}>{t("Puede ser de otra empresa o no publicar más.")}</Vacio>;
  }

  const minimo = minimoDe(publicacion.productoId);
  const [primero, ultimo] = [publicacion.historia[0], publicacion.precio];

  return (
    <>
      <Encabezado
        titulo={vendedor.nombre}
        bajada={abajo.length ? t("{lugar}. Tiene {n} por debajo de tu precio.", { lugar: vendedor.localidad, n: cuantos(abajo.length, "publicación", "publicaciones") }) : t("{lugar}. Respeta tu precio en todo lo que publica.", { lugar: vendedor.localidad })}
        volver={{ ruta: "/precios/vendedores", texto: t("Vendedores") }}
      />
      <Ficha>
        <Filtros nombre={t("Publicación")} valor={publicacion.id} alCambiar={setElegida} opciones={suyas.map((p) => ({ id: p.id, texto: nombreDe(p.productoId).split(",")[0] }))} />
        <div className="grafico-precio">
          <div>
            <p className="cifra">{plata(ultimo)}</p>
            <p>{ultimo < minimo ? <Estado tono="mal" flecha="baja">{t("{diferencia} que tu mínimo", { diferencia: textoDiferencia(diferencia(ultimo, minimo), t) })}</Estado> : t("Dentro de tu precio")}</p>
            <dl className="datos">
              <dt>{t("Tu mínimo")}</dt><dd>{plata(minimo)}</dd>
              <dt>{t("Hace siete días")}</dt><dd>{plata(primero)}</dd>
              <dt>{t("Pago")}</dt><dd>{t(publicacion.cuotas)}</dd>
              <dt>{t("Así desde")}</dt><dd>{momento(publicacion.desde)}</dd>
            </dl>
          </div>
          <figure>
            <Linea historia={publicacion.historia} minimo={minimo} />
            <figcaption><span>{t("Hace siete días")}</span><span className="leyenda-minimo">{t("Tu mínimo")}</span><span>{t("Hoy")}</span></figcaption>
          </figure>
        </div>
      </Ficha>
    </>
  );
}
