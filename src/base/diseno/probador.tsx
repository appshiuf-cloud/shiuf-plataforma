"use client";

import { useEffect, useState } from "react";
import { crearAlmacen } from "../almacen.ts";
import { useTexto } from "../idioma.tsx";
import { COMBINACIONES, GRUPOS, GRUPOS_EN_ORDEN, INICIAL, completar, type Eleccion, type Grupo } from "../variantes.ts";
import { Apariencia } from "./apariencia.tsx";
import { Icono } from "./icono.tsx";

const almacen = crearAlmacen<Partial<Eleccion>>("variantes-2", INICIAL);

/** Aplica las variantes elegidas a toda la app, también en el ingreso y la tienda. */
export function Variantes() {
  const [guardado] = almacen.useValor();
  useEffect(() => { Object.assign(document.documentElement.dataset, completar(guardado)); }, [guardado]);
  return null;
}

/** Muestra chica de cada opción, dibujada con el mismo CSS que la pantalla. */
function Mini({ grupo, opcion, eleccion }: { grupo: Grupo; opcion: string; eleccion: Eleccion }) {
  const datos = { [`data-${grupo}`]: opcion, ...(grupo === "boton" && { "data-tono": eleccion.tono }) };
  const adentro = {
    fondo: null,
    menu: <><i /><i /><i /><i /></>,
    boton: <span className="boton principal"><i className="estrella" /></span>,
    tono: null,
    ficha: <span className="ficha" />,
    campo: <Icono nombre="buscar" tamano={15} />,
    etiqueta: <span className="estado espera">Aa</span>,
    grafico: <><i /><i /><i /></>,
  }[grupo];
  return <span className={`mini mini-${grupo} ${grupo === "menu" ? opcion : ""}`} {...(grupo === "menu" ? {} : datos)} aria-hidden="true">{adentro}</span>;
}

/** Probador de la muestra: cambia el diseño en vivo para elegir mirando. No va en la versión final. */
export function Probador() {
  const { t } = useTexto();
  const [guardado, cambiar] = almacen.useValor();
  const [abierto, setAbierto] = useState(false);
  const eleccion = completar(guardado);
  const igual = (otra: Eleccion) => GRUPOS_EN_ORDEN.every((g) => otra[g] === eleccion[g]);
  const nombreDe = (g: Grupo) => t((GRUPOS[g].opciones as Record<string, string>)[eleccion[g]]);

  if (!abierto) {
    return (
      <button type="button" className="abrir-probador" onClick={() => setAbierto(true)}>
        <Icono nombre="ajustes" tamano={18} /><span>{t("Variantes")}</span>
      </button>
    );
  }
  return (
    <aside className="probador" aria-label={t("Variantes")} onKeyDown={(e) => { if (e.key === "Escape") setAbierto(false); }}>
      <header>
        <h2>{t("Variantes")}</h2>
        <button type="button" className="redondo" aria-label={t("Cerrar")} autoFocus onClick={() => setAbierto(false)}><Icono nombre="cerrar" /></button>
      </header>
      <div className="probador-cuerpo">
        <Apariencia />
        <fieldset>
          <legend>{t("Combinaciones listas")}</legend>
          <div className="probador-listas">
            {COMBINACIONES.map((c) => <button key={c.nombre} type="button" aria-pressed={igual(c.eleccion)} onClick={() => cambiar(c.eleccion)}>{t(c.nombre)}</button>)}
          </div>
        </fieldset>
        {GRUPOS_EN_ORDEN.map((g) => (
          <fieldset key={g}>
            <legend>{t(GRUPOS[g].nombre)}</legend>
            <div className="probador-opciones">
              {Object.entries(GRUPOS[g].opciones).map(([opcion, nombre]) => (
                <button key={opcion} type="button" aria-pressed={eleccion[g] === opcion} onClick={() => cambiar({ ...eleccion, [g]: opcion })}>
                  <Mini grupo={g} opcion={opcion} eleccion={eleccion} />{t(nombre)}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <p className="probador-resumen"><b>{t("Tu elección")}</b><span>{GRUPOS_EN_ORDEN.map((g) => `${t(GRUPOS[g].nombre)}: ${nombreDe(g)}`).join(". ")}.</span></p>
      </div>
    </aside>
  );
}
