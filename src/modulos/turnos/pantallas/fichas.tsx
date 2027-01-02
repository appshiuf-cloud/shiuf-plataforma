"use client";

import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, Buscador, Campo, Encabezado, Estado, Ficha, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide, soloNumero } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useTurnos } from "../estado.tsx";
import { useCuando } from "../cuando.ts";
import { LUGARES, diasEntre, enlaceWhatsapp, ritmoDe, turnosDe } from "../logica.ts";
import type { Ficha as DatosFicha } from "../tipos.ts";
import { CerrarConsulta } from "./atender.tsx";
import { DarTurno } from "./dar.tsx";
import { VerFirma } from "./firma.tsx";

export function Fichas() {
  const { t, momento, cuantos } = useTexto();
  const { hoy, fichas, turnos, sinFirmar } = useTurnos();
  const cuando = useCuando(hoy);
  const [filtro, setFiltro] = useState<"todas" | "sin">("todas");
  const [busqueda, setBusqueda] = useState("");
  const visibles = fichas.filter((f) => (filtro === "todas" || !f.firmo) && coincide(`${f.nombre} ${cuando.detalle(f)}`, busqueda));
  return (
    <>
      <Encabezado titulo={t("Fichas.")} clave={t("Todo en un lugar.")} bajada={sinFirmar.length ? `${cuantos(sinFirmar.length, "ficha sin firmar", "fichas sin firmar")}.` : t("Todas firmadas.")} />
      <div className="barra">
        <Filtros nombre={t("Firma")} valor={filtro} alCambiar={setFiltro} opciones={[{ id: "todas", texto: t("Todas"), cantidad: fichas.length }, { id: "sin", texto: t("Sin firmar"), cantidad: sinFirmar.length }]} />
        <Buscador valor={busqueda} alCambiar={setBusqueda} texto={t("Buscar por nombre o bebé")} />
      </div>
      {visibles.length === 0 ? <Vacio titulo={t("Nada con ese filtro")} objeto="lupa">{t("Probá con otro nombre o borrá la búsqueda.")}</Vacio> : (
        <Tabla nombre={t("Fichas")} filas={visibles} clave={(f) => f.id} columnas={[
          { titulo: t("Nombre"), movil: "titulo", celda: (f) => <span><Enlace href={`/turnos/fichas/${f.id}`} className="fila-link">{f.nombre}</Enlace><small>{cuando.detalle(f)}</small></span> },
          { titulo: t("Último turno"), celda: (f) => cuando.turnoCorto(turnosDe(turnos, f.id, hoy).ultimo) || (f.notas[0] && cuando.fecha(f.notas[0].fecha)) || <span className="suave">{t("Ninguno")}</span> },
          { titulo: t("Próximo"), celda: (f) => cuando.turnoCorto(turnosDe(turnos, f.id, hoy).proximo) || <span className="suave">{t("Sin turno")}</span> },
          { titulo: t("Permiso"), celda: (f) => (f.firmo ? <Estado tono="bien">{t("Firmado")}</Estado> : <Estado tono="espera">{t("Falta firmar")}</Estado>) },
          { titulo: t("Firmó"), movil: "oculta", celda: (f) => (f.firmo ? momento(f.firmo) : "") },
        ]} />
      )}
    </>
  );
}

/** Curva simple: el último punto se lee sin buscarlo y cada punto dice su fecha y su valor. No dice si está bien o mal. */
function Curva({ medida, hoy }: { medida: NonNullable<DatosFicha["medida"]>; hoy: string }) {
  const { t, numero, cuantos } = useTexto();
  const cuando = useCuando(hoy);
  const { puntos, unidad, nombre } = medida;
  const ultimo = puntos[puntos.length - 1];
  const ritmo = ritmoDe(puntos);
  const valores = puntos.map((p) => p.valor);
  const [piso, techo] = [Math.min(...valores), Math.max(...valores)];
  const largo = diasEntre(puntos[0].fecha, ultimo.fecha) || 1;
  const xy = puntos.map((p) => [16 + (diasEntre(puntos[0].fecha, p.fecha) / largo) * 528, 178 - ((p.valor - piso) / (techo - piso || 1)) * 150] as const);
  const camino = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  return (
    <figure className="curva">
      <p><b className="cifra">{numero(ultimo.valor)} {unidad}</b> {ritmo && <span className="suave">{ritmo.cambio > 0 ? "+" : ""}{t("{n} en {dias}, {ritmo} por día", { n: `${numero(ritmo.cambio)} ${unidad}`, dias: cuantos(ritmo.dias, "día", "días"), ritmo: `${numero(ritmo.porDia)} ${unidad}` })}</span>}</p>
      {puntos.length > 1 && <>
        <svg className="linea" viewBox="0 0 560 200" role="img" aria-label={`${t(nombre)}: ${puntos.map((p) => `${cuando.fecha(p.fecha)}, ${numero(p.valor)} ${unidad}`).join("; ")}`}>
          <defs><linearGradient id="curva-relleno" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--g2)" stopOpacity="0.28" /><stop offset="1" stopColor="var(--g2)" stopOpacity="0" /></linearGradient></defs>
          <path d={`${camino}L544 198L16 198Z`} fill="url(#curva-relleno)" />
          <path d={camino} className="linea-precio" stroke="var(--g2)" />
          {xy.map(([x, y], i) => <circle key={puntos[i].fecha} cx={x} cy={y} r={i === xy.length - 1 ? 9 : 6}><title>{`${cuando.fecha(puntos[i].fecha)}: ${numero(puntos[i].valor)} ${unidad}`}</title></circle>)}
        </svg>
        <figcaption><span>{cuando.fecha(puntos[0].fecha)}</span><span>{cuando.fecha(ultimo.fecha)}</span></figcaption>
      </>}
    </figure>
  );
}

function AnotarPeso({ ficha, hoy }: { ficha: DatosFicha; hoy: string }) {
  const { t } = useTexto();
  const avisar = useAviso();
  const { anotarPeso } = useTurnos();
  const [valor, setValor] = useState("");
  const [fecha, setFecha] = useState(hoy);
  const gramos = soloNumero(valor);
  return (
    <form className="anotar" onSubmit={(e) => { e.preventDefault(); if (!gramos || !fecha) return; anotarPeso(ficha.id, fecha, gramos); setValor(""); avisar(t("Peso anotado.")); }}>
      <Campo etiqueta={t("Peso en gramos")}><input required inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="4580" /></Campo>
      <Campo etiqueta={t("Cuándo")}><input required type="date" min={ficha.bebe?.nacio} max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} /></Campo>
      <Boton type="submit">{t("Anotar")}</Boton>
    </form>
  );
}

export function DetalleFicha({ id }: { id: string }) {
  const { t, momento } = useTexto();
  const { hoy, oficio, fichaDe, turnos } = useTurnos();
  const cuando = useCuando(hoy);
  const [dando, setDando] = useState(false);
  const [cerrando, setCerrando] = useState<string>();
  const ficha = fichaDe(id);
  if (!ficha) return <Vacio titulo={t("Esa ficha no existe")} objeto="lupa">{t("Puede ser de otra empresa.")}</Vacio>;
  const { proximo } = turnosDe(turnos, id, hoy);
  const paraCerrar = proximo?.fecha === hoy && proximo.estado === "confirmado";
  const turnoCerrando = turnos.find((x) => x.id === cerrando);
  const nacio = ficha.bebe && ficha.bebe.nacio <= hoy;
  const saludo = t("Hola {nombre},", { nombre: ficha.nombre.split(" ")[0] });
  return (
    <>
      <Encabezado titulo={ficha.nombre} bajada={cuando.detalle(ficha)} volver={{ ruta: "/turnos/fichas", texto: t("Fichas") }}>
        <a className="boton suave" href={enlaceWhatsapp(ficha.telefono, `${saludo} `)} target="_blank" rel="noreferrer"><Icono nombre="mensaje" tamano={18} />{t("Escribirle")}</a>
        {paraCerrar ? <><Boton onClick={() => setDando(true)}>{t("Dar un turno")}</Boton><Boton tipo="principal" onClick={() => setCerrando(proximo.id)}>{t("Cerrar la consulta")}</Boton></> : <Boton tipo="principal" onClick={() => setDando(true)}>{t("Dar un turno")}</Boton>}
      </Encabezado>
      <div className="dos ancha-izquierda">
        <div className="pila">
          {(ficha.medida || (oficio.bebe && nacio)) && (
            <Ficha titulo={ficha.bebe ? t("Peso de {bebe}", { bebe: ficha.bebe.nombre }) : t("Peso")}>
              {ficha.medida ? <Curva medida={ficha.medida} hoy={hoy} /> : <p className="suave">{t("Todavía no hay ninguno anotado.")}</p>}
              <AnotarPeso ficha={ficha} hoy={hoy} />
            </Ficha>
          )}
          <Ficha titulo={t("Lo que pasó")}>
            {ficha.notas.length === 0 ? <p className="suave">{t("Todavía no hay notas. La primera la escribís cuando la atiendas.")}</p> : (
              <ol className="notas">{ficha.notas.map((n, i) => <li key={`${n.fecha}-${i}`}><b>{cuando.fecha(n.fecha)}</b><div><p>{n.texto}</p>{n.plan && <p className="plan"><small>{t("Acordaron")}</small>{n.plan}</p>}</div></li>)}</ol>
            )}
          </Ficha>
        </div>
        <div className="pila">
          <Ficha titulo={t("Próximo turno")}>
            {proximo ? <dl className="datos"><dt>{t("Cuándo")}</dt><dd>{cuando.turno(proximo)}</dd><dt>{t("Motivo")}</dt><dd>{t(proximo.motivo)}</dd><dt>{t("Dónde")}</dt><dd>{t(LUGARES[proximo.lugar].nombre)}</dd></dl> : <p className="suave">{t("No tiene ninguno agendado.")}</p>}
          </Ficha>
          {ficha.tener.length > 0 && <Ficha titulo={t("A tener en cuenta")}><ul className="tener">{ficha.tener.map((x) => <li key={x.texto}><b>{x.texto}</b><small>{x.detalle}</small></li>)}</ul></Ficha>}
          <Ficha titulo={t("Permiso")}>
            {ficha.firmo ? <><p><Estado tono="bien">{t("Firmado")}</Estado> <span className="suave">{momento(ficha.firmo)}</span></p>{ficha.firma && <VerFirma camino={ficha.firma} />}</> : <Estado tono="espera">{t("Falta firmar")}</Estado>}
          </Ficha>
        </div>
      </div>
      {dando && <DarTurno fichaId={id} alCerrar={() => setDando(false)} />}
      {turnoCerrando && <CerrarConsulta turno={turnoCerrando} alCerrar={() => setCerrando(undefined)} />}
    </>
  );
}
