"use client";

import { useState, type CSSProperties } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, BotonEnlace, Dialogo, Encabezado, Estado, Filtros } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useTurnos } from "../estado.tsx";
import { ABRE, CIERRA, DIAS, HOY, LUGARES, comoHora, libres } from "../logica.ts";
import type { Turno } from "../tipos.ts";
import { DarTurno } from "./dar.tsx";

const HORAS = Array.from({ length: CIERRA - ABRE }, (_, i) => ABRE + i);

export function Agenda() {
  const { t, cuantos } = useTexto();
  const avisar = useAviso();
  const { turnos, fichaDe, cambiar, cancelar, dar, pedidos } = useTurnos();
  const [dia, setDia] = useState(HOY);
  const [dando, setDando] = useState<{ dia?: number; hora?: number }>();
  const [abierto, setAbierto] = useState<string>();
  const turno = turnos.find((x) => x.id === abierto);

  const sacar = (x: Turno) => { cancelar(x.id); setAbierto(undefined); avisar(t("Turno cancelado."), () => dar(x)); };
  return (
    <>
      <Encabezado titulo={t("Esta semana,")} clave={cuantos(turnos.length, "turno.", "turnos.")} bajada={pedidos.length ? `${cuantos(pedidos.length, "espera que lo confirmes", "esperan que los confirmes")}.` : t("Todo confirmado.")}>
        <BotonEnlace href="/reservar" icono="pantalla">{t("Ver mi página")}</BotonEnlace>
        <Boton tipo="principal" onClick={() => setDando({})}>{t("Dar un turno")}</Boton>
      </Encabezado>
      <div className="solo-celu"><Filtros nombre={t("Día")} valor={String(dia)} alCambiar={(d) => setDia(Number(d))} opciones={DIAS.map((d, i) => ({ id: String(i), texto: `${t(d.corto)} ${d.fecha}`, cantidad: turnos.filter((x) => x.dia === i).length || undefined }))} /></div>
      <section className="ficha semana" aria-label={t("Agenda de la semana")} style={{ "--horas": HORAS.length } as CSSProperties}>
        <ol className="horas" aria-hidden="true">{HORAS.map((h) => <li key={h}>{comoHora(h)}</li>)}</ol>
        {DIAS.map((d, i) => {
          const suyos = turnos.filter((x) => x.dia === i);
          const huecos = i >= HOY ? libres(turnos, i, 1).filter((h) => h % 1 === 0) : [];
          return (
            <div key={d.corto} className="dia" data-hoy={i === HOY || undefined} data-visto={i === dia || undefined}>
              <h2><small>{t(d.corto)}</small><b>{d.fecha}</b></h2>
              <div className="columna">
                {"feriado" in d && <p className="feriado">{t("Feriado. Sin turnos.")}</p>}
                {huecos.map((h) => (
                  <button key={h} type="button" className="hueco" style={{ "--desde": h - ABRE, "--dura": 1 } as CSSProperties} onClick={() => setDando({ dia: i, hora: h })} aria-label={t("Dar turno el {dia} a las {hora}", { dia: t(d.nombre).toLowerCase(), hora: comoHora(h) })}><Icono nombre="mas" tamano={18} /></button>
                ))}
                {suyos.map((x) => (
                  <button key={x.id} type="button" className={`turno ${x.estado}`} style={{ "--desde": x.hora - ABRE, "--dura": x.dura } as CSSProperties} onClick={() => setAbierto(x.id)}>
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
      {turno && (
        <Dialogo titulo={fichaDe(turno.fichaId)?.nombre ?? ""} alCerrar={() => setAbierto(undefined)}>
          <dl className="datos">
            <dt>{t("Cuándo")}</dt><dd>{t(DIAS[turno.dia].nombre)} {DIAS[turno.dia].fecha}, {comoHora(turno.hora)}</dd>
            <dt>{t("Motivo")}</dt><dd>{t(turno.motivo)}</dd>
            <dt>{t("Dónde")}</dt><dd>{t(LUGARES[turno.lugar].nombre)}</dd>
          </dl>
          <div className="acciones">
            {turno.estado !== "atendido" && <Boton tipo="peligro" onClick={() => sacar(turno)}>{t("Cancelar turno")}</Boton>}
            <BotonEnlace href={`/turnos/fichas/${turno.fichaId}`}>{t("Ver la ficha")}</BotonEnlace>
            {turno.estado === "pedido" && <Boton tipo="principal" onClick={() => { cambiar(turno.id, { estado: "confirmado" }); setAbierto(undefined); avisar(t("Turno confirmado.")); }}>{t("Confirmar")}</Boton>}
            {turno.estado === "confirmado" && turno.dia <= HOY && <Boton tipo="principal" onClick={() => { cambiar(turno.id, { estado: "atendido" }); setAbierto(undefined); avisar(t("Marcado como atendido."), () => cambiar(turno.id, { estado: "confirmado" })); }}>{t("Ya la atendí")}</Boton>}
          </div>
        </Dialogo>
      )}
    </>
  );
}
