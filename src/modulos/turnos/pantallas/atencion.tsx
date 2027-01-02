"use client";

import { useAviso } from "@/base/diseno/aviso.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, BotonEnlace, Campo, Encabezado, Ficha, Llave } from "@/base/diseno/piezas.tsx";
import { soloNumero } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { useTurnos } from "../estado.tsx";
import { LUGARES, SEMANA, comoHora } from "../logica.ts";
import type { Lugar, Motivo } from "../tipos.ts";

const MEDIAS = Array.from({ length: 33 }, (_, i) => 6 + i / 2);

/** Todo lo que cambia de una persona a otra. Lo que se toca acá se ve en el acto en su página. */
export function Atencion() {
  const { t, numero } = useTexto();
  const avisar = useAviso();
  const { empresa, ajustar } = useSesion();
  const { oficio, ajustarOficio } = useTurnos();
  const motivo = (i: number, cambios: Partial<Motivo>) => ajustarOficio({ motivos: oficio.motivos.map((m, n) => (n === i ? { ...m, ...cambios } : m)) });
  const sinUno = (lista: number[], x: number) => (lista.includes(x) ? lista.filter((y) => y !== x) : [...lista, x]);
  return (
    <>
      <Encabezado titulo={t("Cómo atiendo,")} clave={t("a mi manera.")} bajada={t("Se guarda solo y se ve en el acto en tu página.")}>
        <BotonEnlace href="/reservar" tipo="principal">{t("Ver mi página")}</BotonEnlace>
      </Encabezado>
      <div className="dos">
        <div className="pila">
          <Ficha titulo={t("Quién sos")}>
            <div className="formulario">
              <Campo etiqueta={t("Nombre que ve la gente")}><input value={empresa.nombre} onChange={(e) => ajustar({ nombre: e.target.value })} /></Campo>
              <div className="formulario en-dos">
                <Campo etiqueta={t("A qué te dedicás")}><input value={oficio.que} onChange={(e) => ajustarOficio({ que: e.target.value })} /></Campo>
                <Campo etiqueta={t("Tu color")}><input type="color" value={empresa.color} onChange={(e) => ajustar({ color: e.target.value })} /></Campo>
              </div>
            </div>
          </Ficha>
          <Ficha titulo={t("Cuándo")}>
            <div className="formulario">
              <fieldset className="opciones">
                <legend>{t("Días que atendés")}</legend>
                <div className="filtros">{[1, 2, 3, 4, 5, 6].map((d) => <button key={d} type="button" aria-pressed={oficio.dias.includes(d)} disabled={oficio.dias.length === 1 && oficio.dias.includes(d)} onClick={() => ajustarOficio({ dias: sinUno(oficio.dias, d) })}>{t(SEMANA[d].corto)}</button>)}</div>
              </fieldset>
              <div className="formulario en-dos">
                <Campo etiqueta={t("Desde")}><select value={oficio.desde} onChange={(e) => ajustarOficio({ desde: Number(e.target.value) })}>{MEDIAS.filter((h) => h % 1 === 0 && h < oficio.hasta).map((h) => <option key={h} value={h}>{comoHora(h)}</option>)}</select></Campo>
                <Campo etiqueta={t("Hasta")}><select value={oficio.hasta} onChange={(e) => ajustarOficio({ hasta: Number(e.target.value) })}>{MEDIAS.filter((h) => h % 1 === 0 && h > oficio.desde).map((h) => <option key={h} value={h}>{comoHora(h)}</option>)}</select></Campo>
              </div>
            </div>
          </Ficha>
          <Ficha titulo={t("Dónde")}>
            {(Object.keys(LUGARES) as Lugar[]).map((l) => <Llave key={l} etiqueta={t(LUGARES[l].nombre)} prendida={oficio.lugares.includes(l)} alCambiar={(si) => { if (si || oficio.lugares.length > 1) ajustarOficio({ lugares: (Object.keys(LUGARES) as Lugar[]).filter((x) => (x === l ? si : oficio.lugares.includes(x))) }); else avisar(t("Tiene que quedar al menos uno.")); }} />)}
          </Ficha>
        </div>
        <Ficha titulo={t("Consultas y precios")} accion={<Boton icono="mas" onClick={() => ajustarOficio({ motivos: [...oficio.motivos, { nombre: t("Consulta nueva"), dura: 1, precio: 0 }] })}>{t("Sumar")}</Boton>}>
          <ul className="servicios">
            {oficio.motivos.map((m, i) => (
              <li key={i}>
                <Campo etiqueta={t("Nombre")}><input value={m.nombre} onChange={(e) => motivo(i, { nombre: e.target.value })} /></Campo>
                <div>
                  <Campo etiqueta={t("Dura")}><select value={m.dura} onChange={(e) => motivo(i, { dura: Number(e.target.value) })}>{[0.5, 1, 1.5, 2, 2.5, 3].map((d) => <option key={d} value={d}>{comoHora(d)}</option>)}</select></Campo>
                  <Campo etiqueta={t("Precio")}><input inputMode="numeric" value={m.precio ? numero(m.precio) : ""} onChange={(e) => motivo(i, { precio: soloNumero(e.target.value) })} placeholder="0" /></Campo>
                  <button type="button" className="redondo" disabled={oficio.motivos.length === 1} onClick={() => { const antes = oficio.motivos; ajustarOficio({ motivos: antes.filter((_, n) => n !== i) }); avisar(t("Consulta quitada."), () => ajustarOficio({ motivos: antes })); }} aria-label={t("Quitar {nombre}", { nombre: m.nombre })}><Icono nombre="borrar" /></button>
                </div>
              </li>
            ))}
          </ul>
        </Ficha>
      </div>
    </>
  );
}
