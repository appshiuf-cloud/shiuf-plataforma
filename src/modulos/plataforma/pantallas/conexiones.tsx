"use client";

import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, Dialogo, Encabezado, Estado, Filtros, Llave } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import type { Conexion } from "@/base/tipos.ts";
import { CONEXIONES, GRUPOS, type TipoConexion } from "../conexiones.ts";

export function Conexiones() {
  const { t, cuantos, momento } = useTexto();
  const { empresa } = useSesion();
  const [abierta, setAbierta] = useState<TipoConexion>();
  const prendidas = CONEXIONES.filter((c) => empresa.conexiones[c.id]).length;
  return (
    <>
      <Encabezado titulo={t("Conexiones")} bajada={prendidas ? t("{n}. Cargás una vez y el resto se actualiza solo.", { n: cuantos(prendidas, "conexión prendida", "conexiones prendidas") }) : t("Uní SHIUF con lo que ya usás: cargás una vez y el resto se actualiza solo.")} />
      <div className="pila">
        {GRUPOS.map((g) => (
          <section key={g}>
            <h2 className="subtitulo">{t(g)}</h2>
            <ul className="conexiones">
              {CONEXIONES.filter((c) => c.grupo === g).map((c) => {
                const conexion = empresa.conexiones[c.id];
                return (
                  <li key={c.id} className="ficha">
                    <Marca tipo={c} />
                    <div><b>{c.nombre}</b><p className="suave">{t(c.para)}</p></div>
                    <div className="conexion-pie">
                      {c.pronto ? <Estado tono="neutro">{t("Más adelante")}</Estado> : conexion ? <Estado tono="bien">{t("Al día. {cuando}", { cuando: momento(conexion.ultima) })}</Estado> : <Estado tono="neutro">{t("Sin conectar")}</Estado>}
                      {!c.pronto && <Boton onClick={() => setAbierta(c)}>{conexion ? t("Configurar") : t("Conectar")}</Boton>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="nota">{t("Es una muestra: ninguna de estas conexiones manda ni recibe datos reales.")}</p>
      {abierta && <Detalle key={abierta.id} tipo={abierta} alCerrar={() => setAbierta(undefined)} />}
    </>
  );
}

function Marca({ tipo }: { tipo: TipoConexion }) {
  return <i className="conexion-marca" style={{ background: tipo.color }} aria-hidden="true"><Icono nombre={tipo.icono} tamano={24} /></i>;
}

function Detalle({ tipo, alCerrar }: { tipo: TipoConexion; alCerrar: () => void }) {
  const { t } = useTexto();
  const avisar = useAviso();
  const { empresa, ajustar } = useSesion();
  const actual = empresa.conexiones[tipo.id];
  const [datos, setDatos] = useState<Conexion>(actual ?? { stockManda: "shiuf", envia: tipo.envia.slice(0, 3), ultima: "Recién" });
  const [probando, setProbando] = useState<"no" | "espera" | "bien">("no");
  const guardar = (conexion?: Conexion) => {
    const { [tipo.id]: _, ...resto } = empresa.conexiones;
    void _;
    ajustar({ conexiones: conexion ? { ...resto, [tipo.id]: conexion } : resto });
  };
  return (
    <Dialogo titulo={tipo.nombre} ancho alCerrar={alCerrar}>
      <div className="formulario">
        <p>{t(tipo.para)}</p>
        <div className="viaje">
          <fieldset>
            <legend>{t("SHIUF manda")}</legend>
            {tipo.envia.map((x) => <Llave key={x} etiqueta={t(x)} prendida={datos.envia.includes(x)} alCambiar={(v) => setDatos((d) => ({ ...d, envia: v ? [...d.envia, x] : d.envia.filter((y) => y !== x) }))} />)}
          </fieldset>
          <Icono nombre="repetir" tamano={26} />
          <div>
            <b>{t("SHIUF recibe")}</b>
            <ul>{tipo.recibe.map((x) => <li key={x}><Icono nombre="listo" tamano={18} />{t(x)}</li>)}</ul>
          </div>
        </div>
        {tipo.stock && (
          <div className="campo">
            <span>{t("Quién manda en el stock")}</span>
            <Filtros nombre={t("Quién manda en el stock")} valor={datos.stockManda} alCambiar={(stockManda) => setDatos((d) => ({ ...d, stockManda }))} opciones={[{ id: "shiuf", texto: "SHIUF" }, { id: "afuera", texto: tipo.nombre }]} />
            <small>{datos.stockManda === "shiuf" ? t("Cada venta, de donde sea, descuenta acá y se copia a {nombre}.", { nombre: tipo.nombre }) : t("La cantidad se cambia en {nombre} y acá se copia.", { nombre: tipo.nombre })}</small>
          </div>
        )}
        {tipo.nota && <p className="aviso">{t(tipo.nota)}</p>}
        {!actual && <p className="aviso">{t("Al conectar se abre la página de {nombre} para que le des permiso ahí. SHIUF nunca te pide esa contraseña. En esta muestra se conecta al toque, sin abrir nada.", { nombre: tipo.nombre })}</p>}
        <div className="acciones">
          {actual && <Boton tipo="peligro" onClick={() => { guardar(); avisar(t("{nombre} quedó desconectado", { nombre: tipo.nombre }), () => guardar(actual)); alCerrar(); }}>{t("Desconectar")}</Boton>}
          {actual && <Boton disabled={probando === "espera"} onClick={() => { setProbando("espera"); setTimeout(() => setProbando("bien"), 900); }}>{probando === "espera" ? t("Probando") : probando === "bien" ? t("Anda bien") : t("Probar")}</Boton>}
          <Boton tipo="principal" onClick={() => { guardar(datos); avisar(actual ? t("Cambios guardados") : t("{nombre} quedó conectado", { nombre: tipo.nombre })); alCerrar(); }}>{actual ? t("Guardar") : t("Conectar")}</Boton>
        </div>
      </div>
    </Dialogo>
  );
}
