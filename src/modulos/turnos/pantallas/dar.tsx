"use client";

import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Boton, Campo, Dialogo } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useTurnos } from "../estado.tsx";
import { useCuando } from "../cuando.ts";
import { LUGARES, ahora, comoHora, diasConLugar, libres } from "../logica.ts";
import type { Lugar } from "../tipos.ts";

/** Dar un turno a alguien que ya tiene ficha. Solo ofrece horarios donde entra. */
export function DarTurno({ alCerrar, fecha: fechaInicial, hora: horaInicial, fichaId }: { alCerrar: () => void; fecha?: string; hora?: number; fichaId?: string }) {
  const { t } = useTexto();
  const avisar = useAviso();
  const { hoy, oficio, turnos, fichas, dar } = useTurnos();
  const cuando = useCuando(hoy);
  const [ficha, setFicha] = useState(fichaId ?? fichas[0]?.id ?? "");
  const [motivo, setMotivo] = useState(oficio.motivos[0].nombre);
  const [lugar, setLugar] = useState<Lugar>(oficio.lugares[0]);
  const [dia, setDia] = useState(fechaInicial);
  const [elegida, setElegida] = useState<number | undefined>(horaInicial);
  const { dura, precio } = oficio.motivos.find((m) => m.nombre === motivo) ?? oficio.motivos[0];
  const ya = ahora();
  const conLugar = diasConLugar(turnos, oficio, dura, ya, 14);
  const dias = fechaInicial && !conLugar.includes(fechaInicial) ? [fechaInicial, ...conLugar] : conLugar;
  const fecha = dia ?? dias[0] ?? hoy;
  const horas = libres(turnos, oficio, fecha, dura, ya);
  const hora = elegida !== undefined && horas.includes(elegida) ? elegida : horas[0];

  return (
    <Dialogo titulo={t("Dar un turno")} alCerrar={alCerrar}>
      <form className="formulario" onSubmit={(e) => {
        e.preventDefault();
        if (hora === undefined) return;
        dar({ fichaId: ficha, fecha, hora, dura, precio, motivo, lugar, estado: "confirmado" });
        avisar(t("Turno agendado para el {dia} a las {hora}.", { dia: cuando.dia(fecha).toLowerCase(), hora: comoHora(hora) }));
        alCerrar();
      }}>
        <Campo etiqueta={t("Para quién")}>
          <select value={ficha} onChange={(e) => setFicha(e.target.value)}>{fichas.map((f) => <option key={f.id} value={f.id}>{f.nombre}</option>)}</select>
        </Campo>
        <div className="formulario en-dos">
          <Campo etiqueta={t("Motivo")}>
            <select value={motivo} onChange={(e) => setMotivo(e.target.value)}>{oficio.motivos.map((m) => <option key={m.nombre} value={m.nombre}>{t(m.nombre)}</option>)}</select>
          </Campo>
          <Campo etiqueta={t("Dónde")}>
            <select value={lugar} onChange={(e) => setLugar(e.target.value as Lugar)}>{oficio.lugares.map((l) => <option key={l} value={l}>{t(LUGARES[l].nombre)}</option>)}</select>
          </Campo>
          <Campo etiqueta={t("Día")}>
            <select value={fecha} onChange={(e) => setDia(e.target.value)}>{dias.map((f) => <option key={f} value={f}>{cuando.dia(f)}</option>)}</select>
          </Campo>
          <Campo etiqueta={t("Hora")} ayuda={horas.length ? undefined : t("Ese día está completo.")}>
            <select value={hora ?? ""} disabled={!horas.length} onChange={(e) => setElegida(Number(e.target.value))}>{horas.map((h) => <option key={h} value={h}>{comoHora(h)}</option>)}</select>
          </Campo>
        </div>
        <div className="acciones"><Boton onClick={alCerrar}>{t("Cancelar")}</Boton><Boton tipo="principal" type="submit" disabled={hora === undefined}>{t("Agendar")}</Boton></div>
      </form>
    </Dialogo>
  );
}
