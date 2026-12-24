"use client";

import { Encabezado, Ficha } from "@/base/diseno/piezas.tsx";
import { cuantos, numero, plata } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { usePrecios } from "../estado.tsx";
import { Regla } from "../graficos.tsx";
import { SinProductos } from "./resumen.tsx";

export function PreciosMinimos() {
  const { empresa } = useSesion();
  const { productos, publicaciones, alertas, vendedorDe, cambiarMinimo } = usePrecios();
  if (productos.length === 0) return <SinProductos />;
  const enAlerta = new Set(alertas.map((a) => a.id));
  return (
    <>
      <Encabezado
        titulo="Precios mínimos"
        bajada={empresa.toleranciaPrecio ? `Avisamos cuando un precio baja más de ${empresa.toleranciaPrecio} % de tu mínimo. Lo cambiás en Ajustes.` : "Avisamos apenas un precio baja de tu mínimo."}
      />
      <div className="tarjetas">
        {productos.map((p) => {
          const suyas = publicaciones.filter((x) => x.productoId === p.id);
          const abajo = suyas.filter((x) => enAlerta.has(x.id)).length;
          return (
            <Ficha key={p.id} titulo={p.nombre}>
              <label className="campo en-linea">
                <span>Precio mínimo</span>
                <input inputMode="numeric" value={p.minimo ? numero(p.minimo) : ""} onChange={(e) => cambiarMinimo(p.id, Number(e.target.value.replace(/\D/g, "")))} />
              </label>
              <Regla minimo={p.minimo} precios={suyas.map((x) => ({ precio: x.precio, abajo: enAlerta.has(x.id), quien: vendedorDe(x.vendedorId)?.nombre ?? x.id }))} />
              <p className="suave">
                {abajo ? <span className="mal-texto">{cuantos(abajo, "publicación", "publicaciones")} por debajo</span> : "Nadie por debajo"}, de {suyas.length}. La más barata está a {plata(Math.min(...suyas.map((x) => x.precio)))}.
              </p>
            </Ficha>
          );
        })}
      </div>
    </>
  );
}
