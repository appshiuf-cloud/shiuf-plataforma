"use client";

import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Boton, Buscador, Encabezado, Estado, Ficha, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useTurnos } from "../estado.tsx";
import { DIAS, LUGARES, comoHora, turnosDe } from "../logica.ts";
import type { Ficha as DatosFicha, Turno } from "../tipos.ts";
import { DarTurno } from "./dar.tsx";

export function Fichas() {
  const { t, momento, cuantos } = useTexto();
  const { fichas, turnos, sinFirmar } = useTurnos();
  const [filtro, setFiltro] = useState<"todas" | "sin">("todas");
  const [busqueda, setBusqueda] = useState("");
  const visibles = fichas.filter((f) => (filtro === "todas" || !f.firmo) && coincide(`${f.nombre} ${f.detalle}`, busqueda));
  const dia = (x?: Turno) => (x ? `${t(DIAS[x.dia].corto)} ${DIAS[x.dia].fecha}, ${comoHora(x.hora)}` : "");
  return (
    <>
      <Encabezado titulo={t("Fichas.")} clave={t("Todo en un lugar.")} bajada={sinFirmar.length ? `${cuantos(sinFirmar.length, "ficha sin firmar", "fichas sin firmar")}.` : t("Todas firmadas.")} />
      <div className="barra">
        <Filtros nombre={t("Firma")} valor={filtro} alCambiar={setFiltro} opciones={[{ id: "todas", texto: t("Todas"), cantidad: fichas.length }, { id: "sin", texto: t("Sin firmar"), cantidad: sinFirmar.length }]} />
        <Buscador valor={busqueda} alCambiar={setBusqueda} texto={t("Buscar por nombre")} />
      </div>
      {visibles.length === 0 ? <Vacio titulo={t("Nada con ese filtro")} objeto="lupa">{t("Probá con otro nombre o borrá la búsqueda.")}</Vacio> : (
        <Tabla nombre={t("Fichas")} filas={visibles} clave={(f) => f.id} columnas={[
          { titulo: t("Nombre"), movil: "titulo", celda: (f) => <span><Enlace href={`/turnos/fichas/${f.id}`} className="fila-link">{f.nombre}</Enlace><small>{f.detalle}</small></span> },
          { titulo: t("Último turno"), celda: (f) => dia(turnosDe(turnos, f.id).ultimo) || f.notas[0]?.cuando || <span className="suave">{t("Ninguno")}</span> },
          { titulo: t("Próximo"), celda: (f) => dia(turnosDe(turnos, f.id).proximo) || <span className="suave">{t("Sin turno")}</span> },
          { titulo: t("Permiso"), celda: (f) => (f.firmo ? <Estado tono="bien">{t("Firmado")}</Estado> : <Estado tono="espera">{t("Falta firmar")}</Estado>) },
          { titulo: t("Firmó"), movil: "oculta", celda: (f) => (f.firmo ? momento(f.firmo) : "") },
        ]} />
      )}
    </>
  );
}

/** Curva simple: el último punto se lee sin buscarlo y cada punto dice su fecha y su valor. */
function Curva({ medida }: { medida: NonNullable<DatosFicha["medida"]> }) {
  const { t, numero } = useTexto();
  const { puntos, unidad, nombre } = medida;
  const valores = puntos.map((p) => p.valor);
  const [piso, techo] = [Math.min(...valores), Math.max(...valores)];
  const xy = puntos.map((p, i) => [16 + (i / (puntos.length - 1)) * 528, 178 - ((p.valor - piso) / (techo - piso || 1)) * 150] as const);
  const camino = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  const ultimo = puntos[puntos.length - 1];
  const antes = puntos[puntos.length - 2];
  return (
    <figure className="curva">
      <p><b className="cifra">{numero(ultimo.valor)} {unidad}</b> <Estado tono="bien" flecha="sube">{t("{n} desde el {cuando}", { n: `${numero(ultimo.valor - antes.valor)} ${unidad}`, cuando: antes.cuando })}</Estado></p>
      <svg className="linea" viewBox="0 0 560 200" role="img" aria-label={`${t(nombre)}: ${puntos.map((p) => `${p.cuando}, ${numero(p.valor)} ${unidad}`).join("; ")}`}>
        <defs><linearGradient id="curva-relleno" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--g2)" stopOpacity="0.28" /><stop offset="1" stopColor="var(--g2)" stopOpacity="0" /></linearGradient></defs>
        <path d={`${camino}L544 198L16 198Z`} fill="url(#curva-relleno)" />
        <path d={camino} className="linea-precio" stroke="var(--g2)" />
        {xy.map(([x, y], i) => <circle key={puntos[i].cuando} cx={x} cy={y} r={i === xy.length - 1 ? 9 : 6}><title>{`${puntos[i].cuando}: ${numero(puntos[i].valor)} ${unidad}`}</title></circle>)}
      </svg>
      <figcaption><span>{puntos[0].cuando}</span><span>{ultimo.cuando}</span></figcaption>
    </figure>
  );
}

export function DetalleFicha({ id }: { id: string }) {
  const { t, momento } = useTexto();
  const avisar = useAviso();
  const { fichaDe, turnos } = useTurnos();
  const [dando, setDando] = useState(false);
  const ficha = fichaDe(id);
  if (!ficha) return <Vacio titulo={t("Esa ficha no existe")} objeto="lupa">{t("Puede ser de otra empresa.")}</Vacio>;
  const { proximo } = turnosDe(turnos, id);
  return (
    <>
      <Encabezado titulo={ficha.nombre} bajada={ficha.detalle} volver={{ ruta: "/turnos/fichas", texto: t("Fichas") }}>
        <Boton icono="mensaje" onClick={() => avisar(t("Es una muestra: no se mandó nada."))}>{t("Escribirle")}</Boton>
        <Boton tipo="principal" onClick={() => setDando(true)}>{t("Dar un turno")}</Boton>
      </Encabezado>
      <div className="dos ancha-izquierda">
        <div className="pila">
          {ficha.medida && <Ficha titulo={t(ficha.medida.nombre)}><Curva medida={ficha.medida} /></Ficha>}
          <Ficha titulo={t("Lo que pasó")}>
            {ficha.notas.length === 0 ? <p className="suave">{t("Todavía no hay notas. La primera la escribís cuando la atiendas.")}</p> : (
              <ol className="notas">{ficha.notas.map((n) => <li key={n.cuando}><b>{n.cuando}</b><p>{n.texto}</p></li>)}</ol>
            )}
          </Ficha>
        </div>
        <div className="pila">
          <Ficha titulo={t("Próximo turno")}>
            {proximo ? <dl className="datos"><dt>{t("Cuándo")}</dt><dd>{t(DIAS[proximo.dia].nombre)} {DIAS[proximo.dia].fecha}, {comoHora(proximo.hora)}</dd><dt>{t("Motivo")}</dt><dd>{t(proximo.motivo)}</dd><dt>{t("Dónde")}</dt><dd>{t(LUGARES[proximo.lugar].nombre)}</dd></dl> : <p className="suave">{t("No tiene ninguno agendado.")}</p>}
          </Ficha>
          {ficha.tener.length > 0 && <Ficha titulo={t("A tener en cuenta")}><ul className="tener">{ficha.tener.map((x) => <li key={x.texto}><b>{x.texto}</b><small>{x.detalle}</small></li>)}</ul></Ficha>}
          <Ficha titulo={t("Permiso")}>
            {ficha.firmo ? <p><Estado tono="bien">{t("Firmado")}</Estado> <span className="suave">{momento(ficha.firmo)}</span></p> : <div className="acciones"><Estado tono="espera">{t("Falta firmar")}</Estado><Boton onClick={() => avisar(t("Es una muestra: no se mandó nada."))}>{t("Recordarle")}</Boton></div>}
          </Ficha>
        </div>
      </div>
      {dando && <DarTurno fichaId={id} alCerrar={() => setDando(false)} />}
    </>
  );
}
