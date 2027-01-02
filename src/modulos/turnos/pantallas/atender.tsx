"use client";

import { useState } from "react";
import { Boton, Campo, Dialogo, Llave } from "@/base/diseno/piezas.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { soloNumero } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { useCuando } from "../cuando.ts";
import { useTurnos } from "../estado.tsx";
import { enlaceWhatsapp } from "../logica.ts";
import type { Turno } from "../tipos.ts";

/** Lo que se hace al terminar: qué pasó, qué acordaron, el peso si se tomó y el cobro. Después ofrece mandar el resumen. */
export function CerrarConsulta({ turno, alCerrar }: { turno: Turno; alCerrar: () => void }) {
  const { t, plata, numero } = useTexto();
  const { empresa } = useSesion();
  const { fichaDe, oficio, cerrar, hoy } = useTurnos();
  const { detalle } = useCuando(hoy);
  const ficha = fichaDe(turno.fichaId);
  const [dato, setDato] = useState({ peso: "", texto: "", plan: "", pagado: true });
  const [listo, setListo] = useState(false);
  if (!ficha) return null;
  const peso = soloNumero(dato.peso);
  const conPeso = oficio.bebe && !!ficha.bebe && ficha.bebe.nacio <= hoy;
  const resumen = [
    t("Hola {nombre}, te dejo lo que hablamos hoy.", { nombre: ficha.nombre.split(" ")[0] }),
    dato.plan.trim(),
    peso && ficha.bebe ? t("Peso de {bebe}: {peso} g.", { bebe: ficha.bebe.nombre, peso: numero(peso) }) : "",
    empresa.nombre,
  ].filter(Boolean).join("\n\n");

  if (listo) return (
    <Dialogo titulo={t("Consulta cerrada")} alCerrar={alCerrar}>
      <div className="resumen-listo">
        <p className="suave">{dato.plan.trim() ? t("Quedó en la ficha. Si querés, mandale lo que acordaron: se abre WhatsApp con el mensaje escrito y lo enviás vos.") : t("Quedó en la ficha de {nombre}.", { nombre: ficha.nombre })}</p>
        {dato.plan.trim() && <blockquote>{resumen}</blockquote>}
        <div className="acciones">
          <Boton onClick={alCerrar}>{t("Cerrar")}</Boton>
          {dato.plan.trim() && <a className="boton principal" href={enlaceWhatsapp(ficha.telefono, resumen)} target="_blank" rel="noreferrer"><i className="estrella" aria-hidden="true" />{t("Mandar el resumen")}</a>}
        </div>
      </div>
    </Dialogo>
  );

  return (
    <Dialogo titulo={t("Cerrar la consulta")} alCerrar={alCerrar}>
      <form className="formulario" onSubmit={(e) => {
        e.preventDefault();
        cerrar(turno, { fecha: hoy, texto: dato.texto.trim(), ...(dato.plan.trim() ? { plan: dato.plan.trim() } : {}) }, { peso: peso || undefined, pagado: dato.pagado });
        setListo(true);
      }}>
        <p className="suave">{ficha.nombre}. {detalle(ficha)}</p>
        {conPeso && <Campo etiqueta={t("Peso de hoy, en gramos")} ayuda={t("Opcional. Se suma a la curva.")}><input inputMode="numeric" value={dato.peso} onChange={(e) => setDato({ ...dato, peso: e.target.value })} placeholder="4580" /></Campo>}
        <Campo etiqueta={t("Qué viste")} ayuda={t("Queda solo para vos.")}><textarea rows={3} required value={dato.texto} onChange={(e) => setDato({ ...dato, texto: e.target.value })} /></Campo>
        <Campo etiqueta={t("Qué acordaron")} ayuda={t("Es lo que se le puede mandar. Sin esto, no se arma ningún mensaje.")}><textarea rows={3} value={dato.plan} onChange={(e) => setDato({ ...dato, plan: e.target.value })} /></Campo>
        <Llave etiqueta={t("Ya pagó")} detalle={plata(turno.precio)} prendida={dato.pagado} alCambiar={(pagado) => setDato({ ...dato, pagado })} />
        <div className="acciones"><Boton onClick={alCerrar}>{t("Cancelar")}</Boton><Boton tipo="principal" type="submit">{t("Guardar y cerrar")}</Boton></div>
      </form>
    </Dialogo>
  );
}

/** Abre WhatsApp con el recordatorio escrito. No manda nada solo. */
export function Recordar({ turno, texto }: { turno: Turno; texto?: string }) {
  const { t } = useTexto();
  const { empresa } = useSesion();
  const { fichaDe, hoy } = useTurnos();
  const cuando = useCuando(hoy);
  const ficha = fichaDe(turno.fichaId);
  if (!ficha) return null;
  const mensaje = t("Hola {nombre}, soy {quien}. Te recuerdo el turno del {cuando}. Si no podés venir, avisame por acá.", { nombre: ficha.nombre.split(" ")[0], quien: empresa.nombre, cuando: cuando.turno(turno).toLowerCase() });
  return <a className="boton suave" href={enlaceWhatsapp(ficha.telefono, mensaje)} target="_blank" rel="noreferrer"><Icono nombre="mensaje" tamano={18} />{texto ?? t("Recordarle")}</a>;
}
