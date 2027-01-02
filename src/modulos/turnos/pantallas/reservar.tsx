"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, Campo, Inicial } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { soloNumero } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { useTurnos } from "../estado.tsx";
import { useCuando } from "../cuando.ts";
import { LUGARES, ahora, comoHora, diasConLugar, enlaceCalendario, libres, sumarDias } from "../logica.ts";
import { Firma } from "./firma.tsx";

const PASOS = 4;

function Opciones<T extends string | number>({ nombre, lista, valor, alElegir }: { nombre: string; lista: { id: T; texto: ReactNode }[]; valor?: T; alElegir: (v: T) => void }) {
  return (
    <fieldset className="opciones">
      <legend>{nombre}</legend>
      <div className="filtros">{lista.map((o) => <button key={o.id} type="button" aria-pressed={o.id === valor} onClick={() => alElegir(o.id)}>{o.texto}</button>)}</div>
    </fieldset>
  );
}

/** La página que abre la persona desde el celular. La estrella avanza por la línea con cada paso. */
export function Reservar() {
  const { t, plata } = useTexto();
  const { empresa } = useSesion();
  const { hoy, oficio, turnos, reservar } = useTurnos();
  const dice = useCuando(hoy);
  const [paso, setPaso] = useState(0);
  const [motivo, setMotivo] = useState(oficio.motivos[0].nombre);
  const [lugar, setLugar] = useState(oficio.lugares[0]);
  const [dia, setDia] = useState<string>();
  const [elegida, setElegida] = useState<number>();
  const [datos, setDatos] = useState({ nombre: "", telefono: "", cuenta: "", bebe: "", nacio: "", peso: "", acepta: false, firma: "" });
  const titulo = useRef<HTMLHeadingElement>(null);
  const arranque = useRef(true);
  useEffect(() => { if (arranque.current) arranque.current = false; else titulo.current?.focus({ preventScroll: true }); }, [paso]);

  const { dura, precio } = oficio.motivos.find((m) => m.nombre === motivo) ?? oficio.motivos[0];
  const ya = ahora();
  const dias = diasConLugar(turnos, oficio, dura, ya);
  const fecha = dia && (paso === PASOS || dias.includes(dia)) ? dia : dias[0];
  const horas = fecha ? libres(turnos, oficio, fecha, dura, ya) : [];
  const hora = elegida !== undefined && (paso === PASOS || horas.includes(elegida)) ? elegida : undefined;
  const cuando = hora === undefined || !fecha ? "" : `${dice.dia(fecha)}, ${comoHora(hora)}`;
  const nombre = datos.nombre.trim().split(" ")[0];

  const nacido = datos.nacio !== "" && datos.nacio <= hoy;
  const H = [
    [t("¿Cuándo"), t("te queda bien?")],
    [t("¿A nombre"), t("de quién?")],
    [t("Contanos"), t("un poco más.")],
    [t("Leelo con calma"), t("y firmá.")],
    [nombre ? t("Listo, {nombre}.", { nombre }) : t("Listo."), t("Te esperamos.")],
  ][paso];
  const BAJADA = [
    t("{quien} atiende con turno. Elegís vos, a la hora que sea.", { quien: empresa.nombre }), cuando,
    t("Es opcional. Sirve para que ya te esperen con todo listo."),
    t("Es para que puedan guardar tu ficha."), t("Tu pedido ya está en la agenda. Falta que lo confirmen."),
  ][paso];

  return (
    <div className="reserva" style={{ "--marca": empresa.color, "--v": paso / PASOS } as CSSProperties}>
      <Enlace href="/inicio" className="cinta-muestra"><Icono nombre="volver" tamano={17} />{t("Volver al panel. Así saca turno la gente desde el celular.")}</Enlace>
      <header className="reserva-barra vidrio">
        <span className="tienda-marca"><Inicial nombre={empresa.nombre} color={empresa.color} /><span>{empresa.nombre}{oficio.que && <small>{t(oficio.que)}</small>}</span></span>
        <div className="linea-viaje" role="img" aria-label={t("Paso {n} de {total}", { n: Math.min(paso + 1, PASOS), total: PASOS })}>
          {Array.from({ length: PASOS + 1 }, (_, i) => <i key={i} data-hecho={i < paso || undefined} style={{ "--i": i / PASOS } as CSSProperties} />)}
          <img src="/vidrio/estrella.webp" alt="" width={30} height={30} />
        </div>
      </header>
      <main key={paso}>
        <h1 ref={titulo} tabIndex={-1}>{H[0]}<br /><span className="cristal">{H[1]}</span></h1>
        <p className="reserva-bajada">{BAJADA}</p>
        <form className="formulario" onSubmit={(e) => {
          e.preventDefault();
          if (paso === PASOS - 1 && hora !== undefined && fecha) {
            setDia(fecha);
            reservar({ nombre: datos.nombre.trim(), telefono: datos.telefono, cuenta: datos.cuenta.trim(), firma: datos.firma, bebe: oficio.bebe && datos.nacio ? { nombre: datos.bebe.trim() || t("Bebé en camino"), nacio: datos.nacio } : undefined, peso: nacido ? soloNumero(datos.peso) || undefined : undefined }, { fecha, hora, dura, precio, motivo, lugar });
          }
          setPaso(paso + 1);
        }}>
          {paso === 0 && <>
            <Opciones nombre={t("Motivo")} lista={oficio.motivos.map((m) => ({ id: m.nombre, texto: <>{t(m.nombre)}{m.precio > 0 && <span>{plata(m.precio)}</span>}</> }))} valor={motivo} alElegir={setMotivo} />
            {oficio.lugares.length > 1 && <Opciones nombre={t("Dónde")} lista={oficio.lugares.map((l) => ({ id: l, texto: t(LUGARES[l].nombre) }))} valor={lugar} alElegir={setLugar} />}
            <Opciones nombre={t("Día")} lista={dias.map((f) => ({ id: f, texto: dice.dia(f) }))} valor={fecha} alElegir={setDia} />
            {horas.length ? <Opciones nombre={t("Hora")} lista={horas.filter((h) => h % 1 === 0 || dura < 1).map((h) => ({ id: h, texto: comoHora(h) }))} valor={hora} alElegir={setElegida} /> : <p className="aviso">{t("No quedan horarios para esa consulta. Probá con otra.")}</p>}
          </>}
          {paso === 1 && <>
            <Campo etiqueta={t("Tu nombre")}><input required autoComplete="name" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} placeholder={t("Nombre y apellido")} /></Campo>
            {oficio.bebe && <>
              <Campo etiqueta={t("Nombre del bebé")} ayuda={t("Si todavía no nació, dejalo vacío.")}><input value={datos.bebe} onChange={(e) => setDatos({ ...datos, bebe: e.target.value })} /></Campo>
              <div className="formulario en-dos">
                <Campo etiqueta={t("Cuándo nació")} ayuda={t("O la fecha probable de parto.")}><input required type="date" max={sumarDias(hoy, 290)} value={datos.nacio} onChange={(e) => setDatos({ ...datos, nacio: e.target.value })} /></Campo>
                {nacido && <Campo etiqueta={t("Peso al nacer, en gramos")} ayuda={t("Si lo tenés a mano.")}><input inputMode="numeric" value={datos.peso} onChange={(e) => setDatos({ ...datos, peso: e.target.value })} placeholder="3250" /></Campo>}
              </div>
            </>}
            <Campo etiqueta={t("Tu WhatsApp")} ayuda={t("Para avisarte un día antes.")}><input required type="tel" autoComplete="tel" value={datos.telefono} onChange={(e) => setDatos({ ...datos, telefono: e.target.value })} placeholder="11 2345 6789" /></Campo>
          </>}
          {paso === 2 && <Campo etiqueta={t(oficio.pregunta)} ayuda={t(oficio.ayuda)}><textarea rows={5} value={datos.cuenta} onChange={(e) => setDatos({ ...datos, cuenta: e.target.value })} placeholder={t("Escribilo como te salga")} /></Campo>}
          {paso === 3 && <>
            <label className="permiso"><input type="checkbox" required checked={datos.acepta} onChange={(e) => setDatos({ ...datos, acepta: e.target.checked })} /><span>{t(oficio.permiso, { quien: empresa.nombre })} <small>{t("Podés pedir una copia o corregirlos cuando quieras.")}</small></span></label>
            <Firma valor={datos.firma} alCambiar={(firma) => setDatos((d) => ({ ...d, firma }))} />
          </>}
          {paso === PASOS && <div className="entrada">
            <img src="/vidrio/calendario.webp" alt="" width={104} height={115} />
            <span><small>{t("Tu turno")}</small><b>{cuando}</b><small>{t(motivo)}. {t(LUGARES[lugar].nombre)}</small>{precio > 0 && <small>{t("{precio}. Se paga el día de la consulta.", { precio: plata(precio) })}</small>}</span>
          </div>}
          <div className="reserva-pie">
            {paso < PASOS ? <Boton tipo="principal" type="submit" disabled={(paso === 0 && hora === undefined) || (paso === PASOS - 1 && !datos.firma)}>{paso === 0 ? t("Quiero este turno") : paso === PASOS - 1 ? t("Firmar y pedir el turno") : t("Seguir")}</Boton>
              : <Enlace href="/inicio" className="boton principal"><i className="estrella" aria-hidden="true" />{t("Ver cómo le llega")}</Enlace>}
            {paso === PASOS && fecha && hora !== undefined && <a className="boton suave" target="_blank" rel="noreferrer" href={enlaceCalendario({ fecha, hora, dura }, t("Turno con {quien}", { quien: empresa.nombre }), `${t(motivo)}. ${t(LUGARES[lugar].nombre)}`)}>{t("Sumar a mi calendario")}</a>}
            {paso > 0 && paso < PASOS && <button type="button" className="subrayado" onClick={() => setPaso(paso - 1)}>{t("Volver")}</button>}
          </div>
          <small>{t("Es una muestra: no cargues datos reales. Queda solo en este navegador y nada se envía.")}</small>
        </form>
      </main>
    </div>
  );
}
