"use client";

import { useState } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Boton, Encabezado, Estado, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { cuantos, plata } from "@/base/formato.ts";
import { usePrecios } from "../estado.tsx";
import { textoDiferencia } from "../logica.ts";
import { SinProductos } from "./resumen.tsx";

type Filtro = "sin-avisar" | "avisadas" | "todas";

export function Alertas() {
  const { alertas, productos, vendedorDe, marcarAvisadas } = usePrecios();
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
      <Encabezado titulo="Alertas" bajada={sinAvisar.length ? `${cuantos(sinAvisar.length, "publicación bajó", "publicaciones bajaron")} de tu precio y todavía no avisaste.` : "Ya avisaste por todas."}>
        {filtro !== "avisadas" && (
          <Boton tipo="principal" disabled={!marcadas.length} onClick={() => { marcarAvisadas(marcadas.map((a) => a.id), true); setElegidas([]); }}>
            {marcadas.length ? `Marcar ${cuantos(marcadas.length, "avisada", "avisadas")}` : "Marcar como avisadas"}
          </Boton>
        )}
      </Encabezado>
      <div className="barra">
        <Filtros
          nombre="Alertas"
          valor={filtro}
          alCambiar={(f) => { setFiltro(f); setElegidas([]); }}
          opciones={[
            { id: "sin-avisar", texto: "Sin avisar", cantidad: sinAvisar.length },
            { id: "avisadas", texto: "Avisadas", cantidad: avisadas.length },
            { id: "todas", texto: "Todas", cantidad: alertas.length },
          ]}
        />
      </div>
      {visibles.length === 0 ? (
        <Vacio titulo="Nada pendiente">No hay alertas en este grupo.</Vacio>
      ) : (
        <Tabla
          nombre="Alertas de precio"
          filas={visibles}
          clave={(a) => a.id}
          columnas={[
            {
              titulo: "Vendedor",
              movil: "titulo",
              celda: (a) => (
                <span className="con-marca">
                  <input type="checkbox" aria-label={`Elegir ${vendedorDe(a.vendedorId)?.nombre}, ${a.producto.nombre}`} disabled={a.avisada} checked={a.avisada || elegidas.includes(a.id)} onChange={() => alternar(a.id)} />
                  <span><Enlace href={`/precios/vendedores/${a.vendedorId}`} className="fila-link">{vendedorDe(a.vendedorId)?.nombre}</Enlace><small>{a.producto.nombre}</small></span>
                </span>
              ),
            },
            { titulo: "Publica a", numero: true, celda: (a) => <b>{plata(a.precio)}</b> },
            { titulo: "Tu mínimo", numero: true, celda: (a) => plata(a.producto.minimo) },
            { titulo: "Diferencia", numero: true, celda: (a) => <span className="mal-texto">{textoDiferencia(a.diferencia)}</span> },
            { titulo: "Cuotas", movil: "oculta", celda: (a) => a.cuotas },
            { titulo: "Desde", celda: (a) => a.desde },
            { titulo: "Aviso", celda: (a) => (a.avisada ? <Estado tono="curso">Avisado</Estado> : <Estado tono="espera">Pendiente</Estado>) },
          ]}
        />
      )}
      <p className="nota">Marcar como avisada solo lo anota acá. Todavía no se envía ningún mensaje al vendedor.</p>
    </>
  );
}
