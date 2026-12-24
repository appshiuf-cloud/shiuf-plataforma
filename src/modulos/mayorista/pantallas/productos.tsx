"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Esmalte, Icono } from "@/base/diseno/icono.tsx";
import { CampoNumero } from "@/base/diseno/numero.tsx";
import { Boton, BotonEnlace, Buscador, Campo, Dialogo, Encabezado, Estado, Filtros, Llave, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { FotoProducto } from "../envase.tsx";
import { useMayorista } from "../estado.tsx";
import { ajustarPrecio, enPesos, leFalta, quedaPoco } from "../logica.ts";
import type { Canal, Producto } from "../tipos.ts";
import { CANALES } from "./canales.tsx";

type Falta = "" | "foto" | "precio" | "codigo" | "medidas" | "stock";
type Orden = "nombre" | "precio" | "stock";

export function Productos() {
  const { t, plata, cuantos, numero } = useTexto();
  const router = useRouter();
  const avisar = useAviso();
  const { empresa } = useSesion();
  const { productos, cambiarProductos, borrarProductos } = useMayorista();
  const [canal, setCanal] = useState<Canal | "todos">("todos");
  const [rubro, setRubro] = useState("");
  const [falta, setFalta] = useState<Falta>("");
  const [orden, setOrden] = useState<Orden>("nombre");
  const [busqueda, setBusqueda] = useState("");
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [dialogo, setDialogo] = useState<"precio" | "canales" | "borrar">();

  const rubros = [...new Set(productos.map((p) => p.rubro).filter(Boolean))].sort();
  const visibles = productos
    .filter((p) => (canal === "todos" || p.canales.includes(canal)) && (!rubro || p.rubro === rubro))
    .filter((p) => !falta || (falta === "stock" ? p.stock === 0 || quedaPoco(p) : leFalta(p).includes(falta)))
    .filter((p) => coincide(`${p.nombre} ${p.sku} ${p.codigo} ${p.marca}`, busqueda))
    .sort((a, b) => (orden === "nombre" ? a.nombre.localeCompare(b.nombre) : orden === "precio" ? enPesos(b, empresa.dolar) - enPesos(a, empresa.dolar) : (a.stock ?? Infinity) - (b.stock ?? Infinity)));
  const marcados = visibles.filter((p) => elegidos.includes(p.id)).map((p) => p.id);
  const todos = marcados.length > 0 && marcados.length === visibles.length;
  const cerrar = () => { setDialogo(undefined); setElegidos([]); };

  function exportar() {
    const columnas: [string, (p: Producto) => string | number][] = [
      ["SKU", (p) => p.sku], ["Código de barras", (p) => p.codigo], ["Producto", (p) => p.nombre], ["Presentación", (p) => p.presentacion], ["Marca", (p) => p.marca],
      ["Rubro", (p) => p.rubro], ["Precio mayorista", (p) => p.precio], ["Moneda", (p) => p.moneda], ["Precio al público", (p) => p.precioPublico], ["Costo", (p) => p.costo], ["Stock", (p) => p.stock ?? ""],
    ];
    const texto = [columnas.map(([c]) => c), ...visibles.map((p) => columnas.map(([, f]) => f(p)))].map((f) => f.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", texto], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `productos-${empresa.direccion}.csv` }).click();
    URL.revokeObjectURL(url);
    avisar(t("Se bajó la planilla con {n}", { n: cuantos(visibles.length, "producto", "productos") }));
  }

  return (
    <>
      <Encabezado titulo={t("Productos")} bajada={productos.length ? t("{n}. Lo que cambiás acá se ve al momento en tu tienda.", { n: cuantos(productos.length, "producto", "productos") }) : undefined}>
        {productos.length > 0 && <Boton icono="excel" onClick={exportar}>{t("Exportar")}</Boton>}
        <BotonEnlace href="/mayorista/importar" icono="excel">{t("Importar")}</BotonEnlace>
        <BotonEnlace href="/mayorista/productos/nuevo" tipo="principal">{t("Cargar producto")}</BotonEnlace>
      </Encabezado>
      {productos.length === 0 ? (
        <Vacio titulo={t("Tu lista está vacía")}>{t("Cargá el primero a mano o traé toda tu lista pegándola desde Excel.")}</Vacio>
      ) : (
        <>
          <div className="barra">
            <Filtros
              nombre={t("Dónde se vende")}
              valor={canal}
              alCambiar={setCanal}
              opciones={[{ id: "todos", texto: t("Todos"), cantidad: productos.length }, ...CANALES.map((c) => ({ id: c.id, texto: t(c.nombre), cantidad: productos.filter((p) => p.canales.includes(c.id)).length }))]}
            />
            <Buscador valor={busqueda} alCambiar={setBusqueda} texto={t("Nombre, SKU, marca o código")} />
          </div>
          <div className="barra selectores">
            <select aria-label={t("Rubro")} value={rubro} onChange={(e) => setRubro(e.target.value)}>
              <option value="">{t("Todos los rubros")}</option>
              {rubros.map((r) => <option key={r}>{r}</option>)}
            </select>
            <select aria-label={t("Qué le falta")} value={falta} onChange={(e) => setFalta(e.target.value as Falta)}>
              <option value="">{t("Completos e incompletos")}</option>
              <option value="stock">{t("Con poco stock o agotados")}</option>
              <option value="foto">{t("Sin foto")}</option>
              <option value="precio">{t("Sin precio")}</option>
              <option value="codigo">{t("Sin código de barras")}</option>
              <option value="medidas">{t("Sin peso o medidas")}</option>
            </select>
            <select aria-label={t("Orden")} value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
              <option value="nombre">{t("Por nombre")}</option>
              <option value="precio">{t("Más caros primero")}</option>
              <option value="stock">{t("Menos stock primero")}</option>
            </select>
          </div>
          {marcados.length > 0 && (
            <div className="elegidos">
              <b>{cuantos(marcados.length, "elegido", "elegidos")}</b>
              <Boton onClick={() => setDialogo("precio")}>{t("Cambiar precios")}</Boton>
              <Boton onClick={() => setDialogo("canales")}>{t("Dónde se venden")}</Boton>
              <Boton tipo="peligro" onClick={() => setDialogo("borrar")}>{t("Borrar")}</Boton>
              <button type="button" className="redondo" aria-label={t("Soltar la selección")} onClick={() => setElegidos([])}><Icono nombre="cerrar" /></button>
            </div>
          )}
          {visibles.length === 0 ? (
            <Vacio titulo={t("Nada con ese filtro")}>{t("Probá con otra palabra o sacá algún filtro.")}</Vacio>
          ) : (
            <Tabla
              nombre={t("Productos")}
              filas={visibles}
              clave={(p) => p.id}
              elegidas={marcados}
              columnas={[
                {
                  titulo: t("Producto"),
                  cabeza: <label className="con-marca"><input type="checkbox" aria-label={t("Elegir todos")} checked={todos} onChange={() => setElegidos(todos ? [] : visibles.map((p) => p.id))} />{t("Producto")}</label>,
                  movil: "titulo",
                  celda: (p) => (
                    <span className="con-marca">
                      <input type="checkbox" aria-label={t("Elegir {nombre}", { nombre: p.nombre })} checked={elegidos.includes(p.id)} onChange={() => setElegidos((e) => (e.includes(p.id) ? e.filter((x) => x !== p.id) : [...e, p.id]))} />
                      <FotoProducto producto={p} />
                      <span><Enlace href={`/mayorista/productos/${p.id}`} className="fila-link">{p.nombre}</Enlace><small>{[p.presentacion, p.sku].filter(Boolean).join(" · ")}</small></span>
                    </span>
                  ),
                },
                { titulo: t("Mayorista"), numero: true, celda: (p) => (p.precio ? <span><b>{plata(p.precio, p.moneda)}</b>{p.moneda === "USD" && <small>{plata(enPesos(p, empresa.dolar))}</small>}</span> : <Estado tono="espera">{t("Sin precio")}</Estado>) },
                { titulo: t("Público"), numero: true, movil: "oculta", celda: (p) => (p.precioPublico ? plata(p.precioPublico) : <span className="suave">{t("Sin cargar")}</span>) },
                { titulo: "Stock", numero: true, celda: (p) => (p.stock === null ? <span className="suave">{t("No se controla")}</span> : p.stock === 0 ? <Estado tono="mal">{t("Agotado")}</Estado> : quedaPoco(p) ? <Estado tono="espera">{t("Quedan {n}", { n: p.stock })}</Estado> : <b>{numero(p.stock)}</b>) },
                { titulo: t("Se vende en"), celda: (p) => (p.canales.length ? <span className="canales">{CANALES.filter((c) => p.canales.includes(c.id)).map((c) => <span key={c.id} title={t(c.nombre)}><Esmalte nombre={c.icono} color={c.color} /><i className="oculto">{t(c.nombre)}</i></span>)}</span> : <span className="suave">{t("Oculto")}</span>) },
                {
                  titulo: t("Acciones"),
                  movil: "oculta",
                  numero: true,
                  celda: (p) => (
                    <span className="botones-fila">
                      <button type="button" className="redondo" title={t("Editar")} aria-label={t("Editar {nombre}", { nombre: p.nombre })} onClick={() => router.push(`/mayorista/productos/${p.id}`)}><Icono nombre="editar" /></button>
                      <button type="button" className="redondo" title={t("Duplicar")} aria-label={t("Duplicar {nombre}", { nombre: p.nombre })} onClick={() => router.push(`/mayorista/productos/copia-${p.id}`)}><Icono nombre="copiar" /></button>
                    </span>
                  ),
                },
              ]}
            />
          )}
        </>
      )}
      {dialogo === "precio" && <CambioDePrecios productos={productos.filter((p) => marcados.includes(p.id))} alCerrar={() => setDialogo(undefined)} alAplicar={(cambio) => { avisar(t("Cambiaron los precios de {n}", { n: cuantos(marcados.length, "producto", "productos") }), cambiarProductos(marcados, cambio)); cerrar(); }} />}
      {dialogo === "canales" && (
        <Dialogo titulo={t("Dónde se venden")} alCerrar={cerrar}>
          <p className="suave">{t("Se aplica a {n}.", { n: cuantos(marcados.length, "producto", "productos") })}</p>
          {CANALES.map((c) => {
            const prendida = productos.filter((p) => marcados.includes(p.id)).every((p) => p.canales.includes(c.id));
            return <Llave key={c.id} etiqueta={t(c.nombre)} detalle={t(c.detalle)} prendida={prendida} alCambiar={(v) => cambiarProductos(marcados, (p) => ({ ...p, canales: v ? [...new Set([...p.canales, c.id])] : p.canales.filter((x) => x !== c.id) }))} />;
          })}
          <div className="acciones al-final"><Boton tipo="principal" onClick={cerrar}>{t("Listo")}</Boton></div>
        </Dialogo>
      )}
      {dialogo === "borrar" && (
        <Dialogo titulo={t("Borrar {n}", { n: cuantos(marcados.length, "producto", "productos") })} alCerrar={() => setDialogo(undefined)}>
          <p>{t("Salen de tu lista y de tu tienda. Los pedidos que ya los tienen no cambian.")}</p>
          <div className="acciones al-final">
            <Boton onClick={() => setDialogo(undefined)}>{t("Ahora no")}</Boton>
            <Boton tipo="peligro" icono="borrar" onClick={() => { avisar(t("Se borraron {n}", { n: cuantos(marcados.length, "producto", "productos") }), borrarProductos(marcados)); cerrar(); }}>{t("Borrar")}</Boton>
          </div>
        </Dialogo>
      )}
    </>
  );
}

function CambioDePrecios({ productos, alCerrar, alAplicar }: { productos: Producto[]; alCerrar: () => void; alAplicar: (cambio: (p: Producto) => Producto) => void }) {
  const { t, plata } = useTexto();
  const [baja, setBaja] = useState(false);
  const [porcentaje, setPorcentaje] = useState(10);
  const [redondeo, setRedondeo] = useState(100);
  const [publico, setPublico] = useState(true);
  const nuevo = (precio: number, moneda: Producto["moneda"]) => ajustarPrecio(precio, baja ? -porcentaje : porcentaje, moneda === "USD" ? 1 : redondeo);
  return (
    <Dialogo titulo={t("Cambiar precios")} alCerrar={alCerrar}>
      <div className="formulario">
        <Filtros nombre={t("Sentido")} valor={baja ? "baja" : "sube"} alCambiar={(v) => setBaja(v === "baja")} opciones={[{ id: "sube", texto: t("Subir") }, { id: "baja", texto: t("Bajar") }]} />
        <div className="formulario en-dos">
          <CampoNumero etiqueta={t("Porcentaje")} signo="%" valor={porcentaje} alCambiar={(n) => setPorcentaje(Math.min(n, baja ? 100 : 999))} />
          <Campo etiqueta={t("Redondear a")}>
            <select value={redondeo} onChange={(e) => setRedondeo(Number(e.target.value))}>{[1, 10, 100, 500, 1000].map((n) => <option key={n} value={n}>{n === 1 ? t("Sin redondear") : plata(n)}</option>)}</select>
          </Campo>
        </div>
        <Llave etiqueta={t("También el precio al público")} prendida={publico} alCambiar={setPublico} />
        <ul className="antes-despues">
          {productos.slice(0, 4).map((p) => <li key={p.id}><span>{p.nombre}</span><s>{plata(p.precio, p.moneda)}</s><b>{plata(nuevo(p.precio, p.moneda), p.moneda)}</b></li>)}
          {productos.length > 4 && <li className="suave">{t("y {n} más", { n: productos.length - 4 })}</li>}
        </ul>
        <div className="acciones">
          <Boton onClick={alCerrar}>{t("Ahora no")}</Boton>
          <Boton tipo="principal" disabled={!porcentaje} onClick={() => alAplicar((p) => ({ ...p, precio: nuevo(p.precio, p.moneda), precioPublico: publico ? nuevo(p.precioPublico, "ARS") : p.precioPublico }))}>{t("Aplicar")}</Boton>
        </div>
      </div>
    </Dialogo>
  );
}
