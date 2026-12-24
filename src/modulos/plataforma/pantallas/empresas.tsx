"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Boton, Campo, Dialogo, Encabezado, Estado, Inicial, Llave, Tabla } from "@/base/diseno/piezas.tsx";
import { COMUN } from "@/base/ejemplo.ts";
import { direccionDe } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import type { Modulo } from "@/base/modulos.ts";
import { useSesion } from "@/base/sesion.tsx";
import type { ModuloId } from "@/base/tipos.ts";
import { COLORES } from "../colores.ts";

export function Empresas({ modulos }: { modulos: Modulo[] }) {
  const { t, cuantos } = useTexto();
  const { empresa: actual, empresas, cambiarEmpresa } = useSesion();
  const router = useRouter();
  const [creando, setCreando] = useState(false);
  return (
    <>
      <Encabezado titulo={t("Empresas")} bajada={t("{n} SHIUF. Esta pantalla la ve solo el equipo de SHIUF.", { n: cuantos(empresas.length, "empresa usa", "empresas usan") })}>
        <Boton tipo="principal" onClick={() => setCreando(true)}>{t("Crear empresa")}</Boton>
      </Encabezado>
      <Tabla
        nombre={t("Empresas")}
        filas={empresas}
        clave={(e) => e.id}
        columnas={[
          { titulo: t("Empresa"), movil: "titulo", celda: (e) => <span className="con-dibujo"><Inicial nombre={e.nombre} color={e.color} /><span><b>{e.nombre}</b><small>{e.direccion}.shiuf.io</small></span></span> },
          { titulo: t("Usa"), celda: (e) => <span className="grupo">{e.modulos.length ? modulos.filter((m) => e.modulos.includes(m.id)).map((m) => <Estado key={m.id} tono="neutro">{m.nombre.replace("SHIUF ", "")}</Estado>) : <span className="suave">{t("Ningún módulo")}</span>}</span> },
          { titulo: t("Entrar"), celda: (e) => (e.id === actual.id ? <span className="suave">{t("Estás acá")}</span> : <Boton onClick={() => { cambiarEmpresa(e.id); router.push("/inicio"); }}>{t("Ver su panel")}</Boton>) },
        ]}
      />
      {creando && <NuevaEmpresa modulos={modulos} alCerrar={() => setCreando(false)} />}
    </>
  );
}

function NuevaEmpresa({ modulos, alCerrar }: { modulos: Modulo[]; alCerrar: () => void }) {
  const { t } = useTexto();
  const { empresas, crearEmpresa, cambiarEmpresa } = useSesion();
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [color, setColor] = useState<string>(COLORES[2]);
  const [usa, setUsa] = useState<ModuloId[]>(["mayorista"]);
  const direccion = direccionDe(nombre);
  const repetida = empresas.some((e) => e.direccion === direccion);

  return (
    <Dialogo titulo={t("Crear empresa")} alCerrar={alCerrar}>
      <form
        className="formulario"
        onSubmit={(e) => {
          e.preventDefault();
          if (!direccion || repetida) return;
          crearEmpresa({ ...COMUN, id: direccion, nombre: nombre.trim(), color, direccion, modulos: usa, compraMinima: 0, entregas: ["Retiro en local"], pagos: ["Transferencia"], toleranciaPrecio: 0 });
          cambiarEmpresa(direccion);
          router.push("/inicio");
        }}
      >
        <Campo etiqueta={t("Nombre")} ayuda={repetida ? t("Ya hay una empresa con esa dirección.") : direccion ? t("Su dirección va a ser {direccion}.shiuf.io", { direccion }) : undefined}>
          <input required value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus />
        </Campo>
        <Colores valor={color} alCambiar={setColor} />
        {modulos.map((m) => (
          <Llave key={m.id} etiqueta={m.nombre} detalle={t(m.resumen)} prendida={usa.includes(m.id)} alCambiar={(v) => setUsa((lista) => (v ? [...lista, m.id] : lista.filter((x) => x !== m.id)))} />
        ))}
        <div className="acciones">
          <Boton onClick={alCerrar}>{t("Ahora no")}</Boton>
          <Boton tipo="principal" type="submit" disabled={!direccion || repetida}>{t("Crear y entrar")}</Boton>
        </div>
      </form>
    </Dialogo>
  );
}

export function Colores({ valor, alCambiar }: { valor: string; alCambiar: (c: string) => void }) {
  const { t } = useTexto();
  return (
    <fieldset className="colores">
      <legend>{t("Color de la marca")}</legend>
      {COLORES.map((c) => (
        <label key={c} style={{ background: c }}>
          <input type="radio" name="color" value={c} checked={c === valor} onChange={() => alCambiar(c)} aria-label={t("Color {c}", { c })} />
        </label>
      ))}
    </fieldset>
  );
}
