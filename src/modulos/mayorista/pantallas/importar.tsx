"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { Boton, Encabezado, Estado, Ficha, Filtros, Tabla, type Tono } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { PLANILLA } from "../ejemplo.ts";
import { useMayorista } from "../estado.tsx";
import { productoVacio } from "../logica.ts";
import { DESTINOS, comparar, leerPlanilla, reconocer, type Destino, type Fila } from "../planilla.ts";

const TIPOS: Record<Fila["tipo"], { nombre: string; tono: Tono }> = {
  nuevo: { nombre: "Nuevos", tono: "bien" },
  cambia: { nombre: "Cambian", tono: "curso" },
  igual: { nombre: "Sin cambios", tono: "neutro" },
  error: { nombre: "Con problemas", tono: "mal" },
};

export function Importar() {
  const { t, plata, numero, cuantos } = useTexto();
  const router = useRouter();
  const avisar = useAviso();
  const { empresa } = useSesion();
  const { productos, sumarProductos } = useMayorista();
  const [pegado, setPegado] = useState("");
  const [columnas, setColumnas] = useState<(Destino | "")[]>([]);
  const [filtro, setFiltro] = useState<Fila["tipo"] | "todos">("todos");

  const [titulos = [], ...filas] = leerPlanilla(pegado);
  const comparadas = titulos.length ? comparar(filas, columnas, productos) : [];
  const de = (tipo: Fila["tipo"]) => comparadas.filter((f) => f.tipo === tipo);
  const aplicables = de("nuevo").length + de("cambia").length;
  const cargar = (texto: string) => { setPegado(texto); setColumnas(reconocer(leerPlanilla(texto)[0] ?? [])); setFiltro("todos"); };
  const mostrar = (campo: Destino, valor: unknown) => (typeof valor === "number" ? (campo === "stock" ? numero(valor) : plata(valor)) : String(valor ?? ""));

  function aplicar() {
    const deshacer = sumarProductos(
      de("nuevo").map((f) => ({ ...productoVacio(empresa.id), ...f.datos })),
      de("cambia").map((f) => ({ id: f.id!, datos: f.datos })),
    );
    avisar(t("Listo: {nuevos} y {cambios}", { nuevos: cuantos(de("nuevo").length, "nuevo", "nuevos"), cambios: cuantos(de("cambia").length, "actualizado", "actualizados") }), deshacer);
    router.push("/mayorista/productos");
  }

  return (
    <>
      <Encabezado titulo={t("Importar desde Excel")} bajada={t("Nada cambia hasta que revises y confirmes. Después también se puede deshacer.")} volver={{ ruta: "/mayorista/productos", texto: t("Productos") }}>
        {titulos.length > 0 && <Boton tipo="principal" disabled={!aplicables} onClick={aplicar}>{t("Aplicar {n}", { n: cuantos(aplicables, "cambio", "cambios") })}</Boton>}
      </Encabezado>
      <div className="pila">
        <Ficha titulo={t("1. Tu planilla")}>
          <textarea rows={titulos.length ? 3 : 7} value={pegado} onChange={(e) => cargar(e.target.value)} aria-label={t("Celdas pegadas desde Excel")} placeholder={t("Copiá las celdas en Excel o Google Sheets, con los títulos, y pegalas acá.")} />
          <div className="acciones con-aire">
            <label className="boton suave">
              <Icono nombre="excel" tamano={18} />{t("Subir un CSV")}
              <input type="file" accept=".csv,.tsv,.txt,text/csv" className="oculto" onChange={async (e) => { const archivo = e.target.files?.[0]; e.target.value = ""; if (archivo) cargar(await archivo.text()); }} />
            </label>
            <Boton onClick={() => cargar(PLANILLA)}>{t("Usar una de ejemplo")}</Boton>
            {pegado && <Boton icono="cerrar" onClick={() => cargar("")}>{t("Vaciar")}</Boton>}
          </div>
        </Ficha>
        {titulos.length > 0 && (
          <Ficha titulo={t("2. Qué es cada columna")}>
            <div className="columnas">
              {titulos.map((titulo, i) => (
                <label key={i} className="campo">
                  <span>{titulo || t("Columna {n}", { n: i + 1 })}</span>
                  <select value={columnas[i] ?? ""} onChange={(e) => setColumnas((c) => titulos.map((_, j) => (j === i ? (e.target.value as Destino | "") : c[j] === e.target.value ? "" : (c[j] ?? ""))))}>
                    <option value="">{t("No importar")}</option>
                    {DESTINOS.map((d) => <option key={d.id} value={d.id}>{t(d.nombre)}</option>)}
                  </select>
                  <small>{filas.slice(0, 2).map((f) => f[i]).filter(Boolean).join(", ")}</small>
                </label>
              ))}
            </div>
          </Ficha>
        )}
        {comparadas.length > 0 && (
          <section>
            <div className="ficha-titulo"><h2>{t("3. Qué va a pasar")}</h2></div>
            <div className="barra">
              <Filtros nombre={t("Resultado")} valor={filtro} alCambiar={setFiltro} opciones={[{ id: "todos", texto: t("Todos"), cantidad: comparadas.length }, ...(Object.keys(TIPOS) as Fila["tipo"][]).map((id) => ({ id, texto: t(TIPOS[id].nombre), cantidad: de(id).length }))]} />
            </div>
            <Tabla
              nombre={t("Qué va a pasar")}
              filas={comparadas.filter((f) => filtro === "todos" || f.tipo === filtro).slice(0, 200)}
              clave={(f) => String(f.numero)}
              columnas={[
                { titulo: t("Fila"), celda: (f) => f.numero, movil: "oculta" },
                { titulo: t("Producto"), movil: "titulo", celda: (f) => <b>{f.nombre || "–"}</b> },
                { titulo: t("Resultado"), celda: (f) => <Estado tono={TIPOS[f.tipo].tono}>{t(TIPOS[f.tipo].nombre)}</Estado> },
                {
                  titulo: t("Detalle"),
                  celda: (f) => {
                    if (f.motivo) return t(f.motivo);
                    if (f.tipo === "nuevo") return f.datos.precio ? plata(f.datos.precio) : "";
                    const antes = productos.find((p) => p.id === f.id);
                    return <span className="cambios">{f.cambios.map((c) => <span key={c}>{t(DESTINOS.find((d) => d.id === c)!.nombre)}: <s>{mostrar(c, antes?.[c]) || "–"}</s> <b>{mostrar(c, f.datos[c])}</b></span>)}</span>;
                  },
                },
              ]}
            />
          </section>
        )}
      </div>
    </>
  );
}
