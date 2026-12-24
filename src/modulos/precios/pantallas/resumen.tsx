"use client";

import { Enlace } from "@/base/diseno/enlace.tsx";
import { Barras } from "@/base/diseno/barras.tsx";
import { BotonEnlace, Encabezado, Estado, Ficha, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { ALERTAS_SEMANA } from "../ejemplo.ts";
import { usePrecios } from "../estado.tsx";
import { Regla } from "../graficos.tsx";
import { textoDiferencia } from "../logica.ts";

export function Resumen() {
  const { t, plata, cuantos } = useTexto();
  const { alertas, productos, publicaciones, vendedorDe } = usePrecios();
  if (productos.length === 0) return <SinProductos />;
  const enAlerta = new Set(alertas.map((a) => a.id));
  const semana = [...ALERTAS_SEMANA.slice(0, -1), { dia: "Hoy", cantidad: alertas.length }];

  return (
    <>
      <Encabezado
        titulo={alertas.length ? t("{n} por debajo de tu precio", { n: cuantos(alertas.length, "publicación está", "publicaciones están") }) : t("Todos respetan tu precio")}
        bajada={t("Sobre {a} de {b}.", { a: cuantos(publicaciones.length, "publicación", "publicaciones"), b: cuantos(productos.length, "producto", "productos") })}
      >
        {alertas.length > 0 && <BotonEnlace href="/precios/alertas" tipo="principal">{t("Ver las alertas")}</BotonEnlace>}
      </Encabezado>
      <div className="dos ancha-izquierda">
        <Ficha titulo={t("Quién vende más barato")} accion={<small className="suave">{t("La línea es tu precio mínimo")}</small>}>
          <ul className="vigilados">
            {productos.map((p) => {
              const suyas = publicaciones.filter((x) => x.productoId === p.id);
              return (
                <li key={p.id}>
                  <div><b>{p.nombre}</b><span>{plata(p.minimo)}</span></div>
                  <Regla minimo={p.minimo} precios={suyas.map((x) => ({ precio: x.precio, abajo: enAlerta.has(x.id), quien: vendedorDe(x.vendedorId)?.nombre ?? x.id }))} />
                </li>
              );
            })}
          </ul>
        </Ficha>
        <div className="pila">
          <Ficha titulo={t("Alertas por día")}>
            <Barras datos={semana.map((d) => ({ etiqueta: t(d.dia), valor: d.cantidad, texto: String(d.cantidad) }))} nombre={t("Publicaciones por debajo del mínimo en la última semana")} />
          </Ficha>
          {alertas.length > 0 && (
            <Ficha titulo={t("Las más bajas")}>
              <ul className="enlaces">
                {alertas.slice(0, 3).map((a) => (
                  <li key={a.id}>
                    <Enlace href={`/precios/vendedores/${a.vendedorId}`}>
                      <span><b>{vendedorDe(a.vendedorId)?.nombre}</b><small>{a.producto.nombre}</small></span>
                      <Estado tono="mal" flecha="baja">{textoDiferencia(a.diferencia, t)}</Estado>
                    </Enlace>
                  </li>
                ))}
              </ul>
            </Ficha>
          )}
        </div>
      </div>
    </>
  );
}

export function SinProductos() {
  const { t } = useTexto();
  return (
    <Vacio titulo={t("Todavía no vigilamos ningún producto")}>
      {t("Para empezar hace falta tu lista de productos con su precio mínimo. En esta muestra, los datos están en Distribuidora Andén.")}
    </Vacio>
  );
}
