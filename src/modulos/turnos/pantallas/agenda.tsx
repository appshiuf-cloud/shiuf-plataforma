"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, BotonEnlace, Dialogo, Encabezado, Estado, Filtros } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useTurnos } from "../estado.tsx";
import { useCuando } from "../cuando.ts";
import { LUGARES, SEMANA, ahora, comoHora, diaDeSemana, libres, numeroDe, semanaDe, sumarDias } from "../logica.ts";
import type { Turno } from "../tipos.ts";
import { CerrarConsulta, Recordar } from "./atender.tsx";
import { DarTurno } from "./dar.tsx";

export function Agenda() {
  const { t, cuantos, plata } = useTexto();
  const avisar = useAviso();
  const { hoy, oficio, turnos, fichaDe, cambiar, cancelar, dar, pedidos } = useTurnos();
  const cuando = useCuando(hoy);
  const [dia, setDia] = useState(hoy);
  const [dando, setDando] = useState<{ fecha?: string; hora?: number }>();
  const [cerrando, setCerrando] = useState<Turno>();
  const [abierto, setAbierto] = useState<string>();
  const turno = turnos.find((x) => x.id === abierto);
  const tira = useRef<HTMLDivElement>(null);
  useEffect(() => { // En el celular, el día elegido queda a la vista sin mover la página.
    const caja = tira.current?.querySelector<HTMLElement>(".filtros");
    const boton = caja?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (caja && boton) caja.scrollLeft = boton.offsetLeft - caja.offsetLeft - 18;
  }, [dia]);
  const semana = semanaDe(dia);
  const estaSemana = semana.includes(hoy);
  const deLaSemana = turnos.filter((x) => semana.includes(x.fecha));
  const desde = Math.floor(Math.min(oficio.desde, ...deLaSemana.map((x) => x.hora)));
  const hasta = Math.ceil(Math.max(oficio.hasta, ...deLaSemana.map((x) => x.hora + x.dura)));
  const horas = Array.from({ length: hasta - desde }, (_, i) => desde + i);
  const correr = (n: number) => setDia(sumarDias(semana[0], n * 7));

  const sacar = (x: Turno) => { cancelar(x.id); setAbierto(undefined); avisar(t("Turno cancelado."), () => dar(x)); };
  return (
    <>
      <Encabezado titulo={estaSemana ? t("Esta semana,") : t("Semana del {dia},", { dia: cuando.fecha(semana[0]) })} clave={cuantos(deLaSemana.length, "turno.", "turnos.")} bajada={pedidos.length ? `${cuantos(pedidos.length, "espera que lo confirmes", "esperan que los confirmes")}.` : t("Todo confirmado.")}>
        <BotonEnlace href="/reservar" icono="pantalla">{t("Ver mi página")}</BotonEnlace>
        <Boton tipo="principal" onClick={() => setDando({})}>{t("Dar un turno")}</Boton>
      </Encabezado>
      <div className="semanas">
        <button type="button" className="redondo" onClick={() => correr(-1)} aria-label={t("Semana anterior")}><Icono nombre="volver" /></button>
        {!estaSemana && <Boton onClick={() => setDia(hoy)}>{t("Volver a hoy")}</Boton>}
        <button type="button" className="redondo" onClick={() => correr(1)} aria-label={t("Semana siguiente")}><Icono nombre="flecha" /></button>
      </div>
      <div className="solo-celu" ref={tira}><Filtros nombre={t("Día")} valor={dia} alCambiar={setDia} opciones={semana.map((f) => ({ id: f, texto: cuando.corto(f), cantidad: turnos.filter((x) => x.fecha === f).length || undefined }))} /></div>
      <section className="ficha semana" aria-label={t("Agenda de la semana")} style={{ "--horas": horas.length } as CSSProperties}>
        <ol className="horas" aria-hidden="true">{horas.map((h) => <li key={h}>{comoHora(h)}</li>)}</ol>
        {semana.map((f) => {
          const suyos = turnos.filter((x) => x.fecha === f);
          const huecos = libres(turnos, oficio, f, 1, ahora()).filter((h) => h % 1 === 0);
          return (
            <div key={f} className="dia" data-hoy={f === hoy || undefined} data-visto={f === dia || undefined}>
              <h2><small>{t(SEMANA[diaDeSemana(f)].corto)}</small><b>{numeroDe(f)}</b></h2>
              <div className="columna">
                {!oficio.dias.includes(diaDeSemana(f)) && suyos.length === 0 && <p className="feriado">{t("No atendés.")}</p>}
                {huecos.map((h) => (
                  <button key={h} type="button" className="hueco" style={{ "--desde": h - desde, "--dura": 1 } as CSSProperties} onClick={() => setDando({ fecha: f, hora: h })} aria-label={t("Dar turno el {dia} a las {hora}", { dia: cuando.dia(f).toLowerCase(), hora: comoHora(h) })}><Icono nombre="mas" tamano={18} /></button>
                ))}
                {suyos.map((x) => (
                  <button key={x.id} type="button" className={`turno ${x.estado}${x.dura < 1 ? " corto" : ""}`} style={{ "--desde": x.hora - desde, "--dura": x.dura } as CSSProperties} onClick={() => setAbierto(x.id)}>
                    <b>{fichaDe(x.fichaId)?.nombre}</b><small>{comoHora(x.hora)} {t(x.motivo)}</small>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>
      <p className="referencias"><Estado tono="espera">{t("Sin confirmar")}</Estado><Estado tono="curso">{t("Confirmado")}</Estado><Estado tono="neutro">{t("Atendido")}</Estado></p>

      {dando && <DarTurno {...dando} alCerrar={() => setDando(undefined)} />}
      {cerrando && <CerrarConsulta turno={cerrando} alCerrar={() => setCerrando(undefined)} />}
      {turno && (
        <Dialogo titulo={fichaDe(turno.fichaId)?.nombre ?? ""} alCerrar={() => setAbierto(undefined)}>
          <dl className="datos">
            <dt>{t("Cuándo")}</dt><dd>{cuando.turno(turno)}</dd>
            <dt>{t("Motivo")}</dt><dd>{t(turno.motivo)}</dd>
            <dt>{t("Dónde")}</dt><dd>{t(LUGARES[turno.lugar].nombre)}</dd>
            <dt>{t("Precio")}</dt><dd>{plata(turno.precio)} {turno.pagado ? <Estado tono="bien">{t("Pagado")}</Estado> : turno.estado === "atendido" && <Estado tono="espera">{t("Falta cobrar")}</Estado>}</dd>
          </dl>
          <div className="acciones">
            {turno.estado !== "atendido" && <Boton tipo="peligro" onClick={() => sacar(turno)}>{t("Cancelar turno")}</Boton>}
            <BotonEnlace href={`/turnos/fichas/${turno.fichaId}`}>{t("Ver la ficha")}</BotonEnlace>
            {turno.estado === "pedido" && <Boton tipo="principal" onClick={() => { cambiar(turno.id, { estado: "confirmado" }); setAbierto(undefined); avisar(t("Turno confirmado.")); }}>{t("Confirmar")}</Boton>}
            {turno.estado === "confirmado" && turno.fecha > hoy && <Recordar turno={turno} />}
            {turno.estado === "confirmado" && turno.fecha <= hoy && <Boton tipo="principal" onClick={() => { setAbierto(undefined); setCerrando(turno); }}>{t("Cerrar la consulta")}</Boton>}
            {turno.estado === "atendido" && !turno.pagado && <Boton tipo="principal" onClick={() => { cambiar(turno.id, { pagado: true }); avisar(t("Anotado como pagado."), () => cambiar(turno.id, { pagado: false })); }}>{t("Ya pagó")}</Boton>}
          </div>
        </Dialogo>
      )}
    </>
  );
}
