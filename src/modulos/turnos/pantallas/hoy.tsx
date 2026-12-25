"use client";

import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Contador } from "@/base/diseno/contador.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono, Signo } from "@/base/diseno/icono.tsx";
import { Boton, BotonEnlace, Estado, Ficha, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useTurnos } from "../estado.tsx";
import { DIAS, LUGARES, comoHora } from "../logica.ts";
import { DarTurno } from "./dar.tsx";

/** El inicio de quien atiende: qué viene hoy y qué falta para llegar tranquilo. */
export function Hoy() {
  const { t, numero, cuantos } = useTexto();
  const avisar = useAviso();
  const { deHoy, pedidos, sinFirmar, fichaDe, cambiar } = useTurnos();
  const [dando, setDando] = useState(false);
  const faltan = deHoy.filter((x) => x.estado !== "atendido");
  const sinFirmaHoy = sinFirmar.filter((f) => faltan.some((x) => x.fichaId === f.id));

  return (
    <div className="tablero">
      <section className="cielo">
        <div className="cielo-texto">
          <h1>
            {faltan.length ? <>{t("Hoy, {n}.", { n: cuantos(faltan.length, "turno", "turnos") })} <span className="cristal">{t("Arrancás a las {hora}.", { hora: comoHora(faltan[0].hora) })}</span></>
              : <>{t("Por hoy, listo.")} <span className="cristal">{t("Nos vemos mañana.")}</span></>}
          </h1>
          <div className="acciones">
            <Boton tipo="principal" onClick={() => setDando(true)}>{t("Dar un turno")}</Boton>
            <BotonEnlace href="/reservar" icono="pantalla">{t("Ver mi página")}</BotonEnlace>
          </div>
        </div>
        <div className="con-vidrio">
          <img src="/vidrio/calendario.webp" alt="" width={230} height={255} />
          <dl>
            <div className="vidrio"><dt>{t("Para confirmar")}</dt><dd><Contador valor={pedidos.length} formato={numero} /></dd></div>
            <div className="vidrio"><dt>{t("Sin firmar")}</dt><dd><Contador valor={sinFirmar.length} formato={numero} /></dd></div>
          </dl>
        </div>
      </section>

      <div className="dos">
        <Ficha titulo={t("Turnos de hoy")}>
          {deHoy.length === 0 ? <Vacio titulo={t("Nada agendado")}>{t("Los turnos que des para hoy aparecen acá.")}</Vacio> : (
            <ul className="enlaces pastillas">
              {deHoy.map((x) => {
                const ficha = fichaDe(x.fichaId);
                return (
                  <li key={x.id}>
                    <Enlace href={`/turnos/fichas/${x.fichaId}`}>
                      <b className="hora">{comoHora(x.hora)}</b>
                      <span><b>{ficha?.nombre}</b><small>{t(x.motivo)}. {t(LUGARES[x.lugar].nombre)}</small></span>
                      {x.estado === "atendido" ? <Estado tono="neutro">{t("Atendido")}</Estado> : ficha?.firmo ? <Estado tono="bien">{t("Ficha lista")}</Estado> : <Estado tono="espera">{t("Falta firmar")}</Estado>}
                    </Enlace>
                  </li>
                );
              })}
            </ul>
          )}
        </Ficha>
        <Ficha titulo={t("Para resolver")}>
          {pedidos.length + sinFirmaHoy.length === 0 ? <Vacio titulo={t("Nada pendiente")}>{t("Cuando alguien saque un turno desde tu página, lo confirmás acá.")}</Vacio> : (
            <ul className="renglon-accion">
              {pedidos.map((x) => (
                <li key={x.id}>
                  <Signo nombre="agenda" grande />
                  <span><b>{fichaDe(x.fichaId)?.nombre}</b><small>{t("Pidió el {dia} {fecha} a las {hora}", { dia: t(DIAS[x.dia].nombre).toLowerCase(), fecha: DIAS[x.dia].fecha, hora: comoHora(x.hora) })}</small></span>
                  <Boton onClick={() => { cambiar(x.id, { estado: "confirmado" }); avisar(t("Turno confirmado."), () => cambiar(x.id, { estado: "pedido" })); }}>{t("Confirmar")}</Boton>
                </li>
              ))}
              {sinFirmaHoy.map((f) => (
                <li key={f.id}>
                  <Signo nombre="nota" grande />
                  <span><b>{f.nombre}</b><small>{t("Viene hoy y no firmó el permiso")}</small></span>
                  <Boton onClick={() => avisar(t("Es una muestra: no se mandó nada."))}>{t("Recordarle")}</Boton>
                </li>
              ))}
            </ul>
          )}
          {faltan[0] && <Enlace href={`/turnos/fichas/${faltan[0].fichaId}`} className="proximo"><span><small>{t("El que sigue")}</small><b>{fichaDe(faltan[0].fichaId)?.nombre}</b><small>{fichaDe(faltan[0].fichaId)?.detalle}</small></span><Icono nombre="flecha" /></Enlace>}
        </Ficha>
      </div>
      {dando && <DarTurno alCerrar={() => setDando(false)} />}
    </div>
  );
}
