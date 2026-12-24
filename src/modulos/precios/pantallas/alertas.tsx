"use client";

import { useState } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Boton, Encabezado, Estado, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { usePrecios } from "../estado.tsx";
import { textoDiferencia } from "../logica.ts";
import { SinProductos } from "./resumen.tsx";

type Filtro = "sin-avisar" | "avisadas" | "todas";

export function Alertas() {
  const { alertas, productos, vendedorDe, marcarAvisadas } = usePrecios();
  const { t, plata, cuantos, momento } = useTexto();
  const [filtro, setFiltro] = useState<Filtro>("sin-avisar");
  const [elegidas, setElegidas] = useState<string[]>([]);
  if (productos.length === 0) return <SinProductos />;

  const sinAvisar = alertas.filter((a) => !a.avisada);
  const avisadas = alertas.filter((a) => a.avisada);
  const visibles = { "sin-avisar": sinAvisar, avisadas, todas: alertas }[filtro];
  const marcadas = visibles.filter((a) => elegidas.includes(a.id) && !a.avisada);
  const alternar = (id: string) => setElegidas((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));

  return (
    <>
      <Encabezado titulo={t("Alertas")} bajada={sinAvisar.length ? t("{n} de tu precio y todavía no avisaste.", { n: cuantos(sinAvisar.length, "publicación bajó", "publicaciones bajaron") }) : t("Ya avisaste por todas.")}>
        {filtro !== "avisadas" && (
          <Boton tipo="principal" disabled={!marcadas.length} onClick={() => { marcarAvisadas(marcadas.map((a) => a.id), true); setElegidas([]); }}>
            {marcadas.length ? t("Marcar {n}", { n: cuantos(marcadas.length, "avisada", "avisadas") }) : t("Marcar como avisadas")}
          </Boton>
        )}
      </Encabezado>
      <div className="barra">
        <Filtros
          nombre={t("Alertas")}
          valor={filtro}
          alCambiar={(f) => { setFiltro(f); setElegidas([]); }}
          opciones={[
            { id: "sin-avisar", texto: t("Sin avisar"), cantidad: sinAvisar.length },
            { id: "avisadas", texto: t("Avisadas"), cantidad: avisadas.length },
            { id: "todas", texto: t("Todas"), cantidad: alertas.length },
          ]}
        />
      </div>
      {visibles.length === 0 ? (
        <Vacio titulo={t("Nada pendiente")}>{t("No hay alertas en este grupo.")}</Vacio>
      ) : (
        <Tabla
          nombre={t("Alertas de precio")}
          filas={visibles}
          clave={(a) => a.id}
          columnas={[
            {
              titulo: t("Vendedor"),
              movil: "titulo",
              celda: (a) => (
                <span className="con-marca">
                  <input type="checkbox" aria-label={t("Elegir {nombre}", { nombre: `${vendedorDe(a.vendedorId)?.nombre}, ${a.producto.nombre}` })} disabled={a.avisada} checked={a.avisada || elegidas.includes(a.id)} onChange={() => alternar(a.id)} />
                  <span><Enlace href={`/precios/vendedores/${a.vendedorId}`} className="fila-link">{vendedorDe(a.vendedorId)?.nombre}</Enlace><small>{a.producto.nombre}</small></span>
                </span>
              ),
            },
            { titulo: t("Publica a"), numero: true, celda: (a) => <b>{plata(a.precio)}</b> },
            { titulo: t("Tu mínimo"), numero: true, celda: (a) => plata(a.producto.minimo) },
            { titulo: t("Diferencia"), numero: true, celda: (a) => <Estado tono="mal" flecha="baja">{textoDiferencia(a.diferencia, t)}</Estado> },
            { titulo: t("Cuotas"), movil: "oculta", celda: (a) => t(a.cuotas) },
            { titulo: t("Desde"), celda: (a) => momento(a.desde) },
            { titulo: t("Aviso"), celda: (a) => (a.avisada ? <Estado tono="curso">{t("Avisado")}</Estado> : <Estado tono="espera">{t("Pendiente")}</Estado>) },
          ]}
        />
      )}
      <p className="nota">{t("Marcar como avisada solo lo anota acá. Todavía no se envía ningún mensaje al vendedor.")}</p>
    </>
  );
}
