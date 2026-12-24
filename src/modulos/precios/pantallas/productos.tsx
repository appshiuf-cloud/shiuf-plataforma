"use client";

import { Encabezado, Estado, Ficha } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { CampoNumero } from "@/base/diseno/numero.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { usePrecios } from "../estado.tsx";
import { Regla } from "../graficos.tsx";
import { SinProductos } from "./resumen.tsx";

export function PreciosMinimos() {
  const { t, plata, cuantos } = useTexto();
  const { empresa } = useSesion();
  const { productos, publicaciones, alertas, vendedorDe, cambiarMinimo } = usePrecios();
  if (productos.length === 0) return <SinProductos />;
  const enAlerta = new Set(alertas.map((a) => a.id));
  return (
    <>
      <Encabezado
        titulo={t("Precios mínimos")}
        bajada={empresa.toleranciaPrecio ? t("Avisamos cuando un precio baja más de {n} % de tu mínimo. Lo cambiás en Ajustes.", { n: empresa.toleranciaPrecio }) : t("Avisamos apenas un precio baja de tu mínimo.")}
      />
      <div className="tarjetas">
        {productos.map((p) => {
          const suyas = publicaciones.filter((x) => x.productoId === p.id);
          const abajo = suyas.filter((x) => enAlerta.has(x.id)).length;
          return (
            <Ficha key={p.id} titulo={p.nombre}>
              <CampoNumero etiqueta={t("Precio mínimo")} signo="$" valor={p.minimo} alCambiar={(n) => cambiarMinimo(p.id, n)} />
              <Regla minimo={p.minimo} precios={suyas.map((x) => ({ precio: x.precio, abajo: enAlerta.has(x.id), quien: vendedorDe(x.vendedorId)?.nombre ?? x.id }))} />
              <div className="regla-pie">
                {abajo ? <Estado tono="mal" flecha="baja">{t("{n} por debajo", { n: cuantos(abajo, "publicación", "publicaciones") })}</Estado> : <Estado tono="bien">{t("Nadie por debajo")}</Estado>}
                <p className="suave">{t("Son {total} en total y la más barata está a {precio}.", { total: suyas.length, precio: plata(Math.min(...suyas.map((x) => x.precio))) })}</p>
              </div>
            </Ficha>
          );
        })}
      </div>
    </>
  );
}
