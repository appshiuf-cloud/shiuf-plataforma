"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { CampoNumero } from "@/base/diseno/numero.tsx";
import { Boton, BotonEnlace, Campo, Dialogo, Encabezado, Ficha, Llave, Vacio } from "@/base/diseno/piezas.tsx";
import { achicar } from "@/base/imagen.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import type { Moneda } from "@/base/tipos.ts";
import { CodigoDeBarras } from "../barras.tsx";
import { codigoPropio, codigoValido } from "../codigos.ts";
import { FotoProducto } from "../portada.tsx";
import { useMayorista } from "../estado.tsx";
import { Lector } from "../lector.tsx";
import { enPesos, leFalta, margen, productoVacio } from "../logica.ts";
import type { Producto } from "../tipos.ts";
import { CANALES } from "./canales.tsx";

const FALTA = { foto: "Foto", precio: "Precio", codigo: "Código de barras", medidas: "Peso y medidas" } as const;

/** Sirve para editar (/id), crear (/nuevo o /nuevo-<código>) y duplicar (/copia-<id>). */
export function EditarProducto({ id }: { id: string }) {
  const { t } = useTexto();
  const { empresa } = useSesion();
  const { productos } = useMayorista();
  const copiado = id.startsWith("copia-") ? productos.find((p) => p.id === id.slice(6)) : undefined;
  const inicial = id.startsWith("nuevo")
    ? { ...productoVacio(empresa.id), codigo: id.slice(6) }
    : copiado ? { ...copiado, id: "", nombre: t("{nombre} (copia)", { nombre: copiado.nombre }), sku: "", codigo: "", stock: copiado.stock === null ? null : 0 } : productos.find((p) => p.id === id);
  if (!inicial) return <Vacio titulo={t("No encontramos ese producto")} accion={<BotonEnlace href="/mayorista/productos" icono="volver">{t("Ver los productos")}</BotonEnlace>}>{t("Puede ser de otra empresa o estar borrado.")}</Vacio>;
  return <Formulario key={`${empresa.id}-${id}`} inicial={inicial} />;
}

function Formulario({ inicial }: { inicial: Producto }) {
  const { t, plata, numero, frase, momento } = useTexto();
  const router = useRouter();
  const avisar = useAviso();
  const listas = useId();
  const { empresa } = useSesion();
  const { productos, movimientos, guardarProducto, borrarProductos } = useMayorista();
  const [p, setP] = useState(inicial);
  const [dialogo, setDialogo] = useState<"escanear" | "etiqueta" | "borrar">();
  const [cargando, setCargando] = useState(false);
  const poner = (cambios: Partial<Producto>) => setP((antes) => ({ ...antes, ...cambios }));
  const texto = (campo: "nombre" | "sku" | "codigo" | "marca" | "rubro" | "presentacion" | "descripcion") => ({ value: p[campo], onChange: (e: { target: { value: string } }) => poner({ [campo]: e.target.value }) });

  const nuevo = !p.id;
  const cambio = JSON.stringify(p) !== JSON.stringify(inicial);
  const otros = productos.filter((x) => x.id !== p.id);
  const mismoCodigo = p.codigo ? otros.find((x) => x.codigo === p.codigo) : undefined;
  const mismoSku = p.sku ? otros.find((x) => x.sku.toLowerCase() === p.sku.toLowerCase()) : undefined;
  const malCodigo = p.codigo !== "" && !codigoValido(p.codigo);
  const ganancia = margen(p.precio, p.costo);
  const precioPesos = enPesos(p, empresa.dolar);
  const falta = leFalta(p);
  const suyos = movimientos.filter((m) => m.productoId === p.id).slice(0, 6);
  const opciones = (campo: "marca" | "rubro") => [...new Set(productos.map((x) => x[campo]).filter(Boolean))];

  async function sumarFotos(archivos: FileList | null) {
    if (!archivos?.length) return;
    setCargando(true);
    try {
      const fotos = await Promise.all([...archivos].slice(0, 8 - p.fotos.length).map((a) => achicar(a)));
      setP((antes) => ({ ...antes, fotos: [...antes.fotos, ...fotos] }));
    } catch {
      avisar(t("No pudimos leer esa foto. Probá con JPG, PNG o WebP."));
    }
    setCargando(false);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardarProducto({ ...p, nombre: p.nombre.trim() });
        avisar(nuevo ? t("{nombre} ya está en tu lista", { nombre: p.nombre }) : t("Cambios guardados"));
        router.push("/mayorista/productos");
      }}
    >
      <Encabezado titulo={p.nombre || t("Producto nuevo")} volver={{ ruta: "/mayorista/productos", texto: t("Productos") }}>
        {!nuevo && <Boton icono="copiar" onClick={() => router.push(`/mayorista/productos/copia-${p.id}`)}>{t("Duplicar")}</Boton>}
        {!nuevo && <Boton tipo="peligro" icono="borrar" onClick={() => setDialogo("borrar")}>{t("Borrar")}</Boton>}
        <Boton tipo="principal" type="submit" disabled={!cambio || !p.nombre.trim() || malCodigo}>{nuevo ? t("Crear producto") : t("Guardar cambios")}</Boton>
      </Encabezado>

      <div className="dos ancha-izquierda">
        <div className="pila">
          <Ficha titulo={t("Fotos")} accion={<small>{t("La primera es la portada")}</small>}>
            <ul className="galeria">
              {p.fotos.map((f, i) => (
                <li key={f.slice(-60) + i}>
                  <span className="foto"><img src={f} alt={t("Foto {n}", { n: i + 1 })} /></span>
                  <div>
                    {i > 0 && <button type="button" onClick={() => poner({ fotos: [f, ...p.fotos.filter((_, j) => j !== i)] })}>{t("Portada")}</button>}
                    <button type="button" onClick={() => poner({ fotos: p.fotos.filter((_, j) => j !== i) })}>{t("Quitar")}</button>
                  </div>
                </li>
              ))}
              {p.fotos.length < 8 && (
                <li>
                  <label className="sumar-foto" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void sumarFotos(e.dataTransfer.files); }}>
                    <Icono nombre="camara" tamano={26} />{cargando ? t("Achicando") : t("Sumar fotos")}
                    <input type="file" accept="image/*" multiple className="oculto" onChange={(e) => { void sumarFotos(e.target.files); e.target.value = ""; }} />
                  </label>
                </li>
              )}
            </ul>
          </Ficha>

          <Ficha titulo={t("Qué es")}>
            <div className="formulario en-dos">
              <div className="entero"><Campo etiqueta={t("Nombre")}><input required maxLength={80} {...texto("nombre")} /></Campo></div>
              <Campo etiqueta={t("Presentación")}><input placeholder="12 × 500 g" {...texto("presentacion")} /></Campo>
              <Campo etiqueta={t("Rubro")}><input list={`${listas}r`} {...texto("rubro")} /></Campo>
              <Campo etiqueta={t("Marca")}><input list={`${listas}m`} {...texto("marca")} /></Campo>
              <Campo etiqueta="SKU" ayuda={mismoSku ? t("Ya lo usa {nombre}.", { nombre: mismoSku.nombre }) : undefined}><input {...texto("sku")} /></Campo>
              <div className="entero"><Campo etiqueta={t("Descripción")}><textarea rows={3} {...texto("descripcion")} /></Campo></div>
            </div>
            <datalist id={`${listas}r`}>{opciones("rubro").map((x) => <option key={x} value={x} />)}</datalist>
            <datalist id={`${listas}m`}>{opciones("marca").map((x) => <option key={x} value={x} />)}</datalist>
          </Ficha>

          <Ficha titulo={t("Precio")}>
            <div className="formulario en-dos">
              <CampoNumero etiqueta={t("Precio mayorista")} signo={p.moneda === "USD" ? "US$" : "$"} valor={p.precio} alCambiar={(precio) => poner({ precio })} ayuda={p.moneda === "USD" && p.precio ? t("Hoy son {pesos}, con el dólar a {dolar}.", { pesos: plata(precioPesos), dolar: plata(empresa.dolar) }) : undefined} />
              <Campo etiqueta={t("Moneda")}>
                <select value={p.moneda} onChange={(e) => poner({ moneda: e.target.value as Moneda })}><option value="ARS">{t("Pesos")}</option><option value="USD">{t("Dólares")}</option></select>
              </Campo>
              <CampoNumero etiqueta={t("Costo")} signo={p.moneda === "USD" ? "US$" : "$"} valor={p.costo} alCambiar={(costo) => poner({ costo })} ayuda={t("Solo lo ves vos.")} />
              <CampoNumero etiqueta={t("Precio al público")} signo="$" valor={p.precioPublico} alCambiar={(precioPublico) => poner({ precioPublico })} />
            </div>
            {ganancia !== null && (
              <dl className="ganancia" data-mal={ganancia < 0 || undefined}>
                <div><dt>{t("Ganás por bulto")}</dt><dd>{plata(p.precio - p.costo, p.moneda)}</dd></div>
                <div><dt>{t("Margen")}</dt><dd>{ganancia} %</dd></div>
                {p.precioPublico > 0 && <div><dt>{t("Gana tu cliente")}</dt><dd>{margen(p.precioPublico, precioPesos)} %</dd></div>}
              </dl>
            )}
          </Ficha>

          <Ficha titulo={t("Stock y código")}>
            <Llave etiqueta={t("Controlar el stock")} detalle={p.stock === null ? t("Se puede pedir siempre, sin límite.") : t("Baja solo con cada pedido y vuelve si se cancela.")} prendida={p.stock !== null} alCambiar={(v) => poner({ stock: v ? 0 : null })} />
            <div className="formulario en-dos con-aire">
              {p.stock !== null && <CampoNumero etiqueta={t("Cantidad")} valor={p.stock} alCambiar={(stock) => poner({ stock })} />}
              {p.stock !== null && <CampoNumero etiqueta={t("Avisarme cuando queden")} valor={p.avisoStock} alCambiar={(avisoStock) => poner({ avisoStock })} />}
              <div className="entero">
                <Campo etiqueta={t("Código de barras")} ayuda={malCodigo ? t("Ese código no es válido: revisá los números.") : mismoCodigo ? t("Ya lo usa {nombre}.", { nombre: mismoCodigo.nombre }) : undefined}>
                  <input inputMode="numeric" aria-invalid={malCodigo} {...texto("codigo")} />
                </Campo>
              </div>
            </div>
            <div className="acciones con-aire">
              <Boton icono="escaner" onClick={() => setDialogo("escanear")}>{t("Escanear")}</Boton>
              {!p.codigo && <Boton onClick={() => poner({ codigo: codigoPropio(Date.now() % 1e10) })}>{t("Crear un código propio")}</Boton>}
              {p.codigo && !malCodigo && <Boton icono="imprimir" onClick={() => setDialogo("etiqueta")}>{t("Ver la etiqueta")}</Boton>}
            </div>
          </Ficha>

          <Ficha titulo={t("Peso y medidas del bulto")} accion={<small>{t("Para cotizar envíos")}</small>}>
            <div className="formulario en-cuatro">
              <CampoNumero etiqueta={t("Peso, en gramos")} valor={p.peso} alCambiar={(peso) => poner({ peso })} />
              <CampoNumero etiqueta={t("Largo, en cm")} valor={p.largo} alCambiar={(largo) => poner({ largo })} />
              <CampoNumero etiqueta={t("Ancho, en cm")} valor={p.ancho} alCambiar={(ancho) => poner({ ancho })} />
              <CampoNumero etiqueta={t("Alto, en cm")} valor={p.alto} alCambiar={(alto) => poner({ alto })} />
            </div>
          </Ficha>
        </div>

        <div className="pila pegada">
          <Ficha titulo={t("Así se ve en tu tienda")}>
            <div className="previa">
              <FotoProducto producto={p} />
              <small>{p.marca || t("Marca")}</small>
              <b>{p.nombre || t("Nombre")}</b>
              <span>{p.presentacion}</span>
              <strong>{precioPesos ? plata(precioPesos) : t("Sin precio")}</strong>
            </div>
          </Ficha>
          <Ficha titulo={t("Dónde se vende")}>
            {CANALES.map((c) => <Llave key={c.id} etiqueta={t(c.nombre)} detalle={t(c.detalle)} prendida={p.canales.includes(c.id)} alCambiar={(v) => poner({ canales: v ? [...p.canales, c.id] : p.canales.filter((x) => x !== c.id) })} />)}
            <Llave etiqueta={t("Destacado")} detalle={t("Aparece primero en tu tienda.")} prendida={p.destacado} alCambiar={(destacado) => poner({ destacado })} />
            <Llave etiqueta={t("Ingreso nuevo")} prendida={p.nuevo} alCambiar={(v) => poner({ nuevo: v })} />
          </Ficha>
          {falta.length > 0 && (
            <Ficha titulo={t("Le falta")}>
              <ul className="faltantes">{falta.map((f) => <li key={f}>{t(FALTA[f])}</li>)}</ul>
            </Ficha>
          )}
          {suyos.length > 0 && (
            <Ficha titulo={t("Movimientos de stock")}>
              <ul className="movimientos">
                {suyos.map((m) => <li key={m.id}><span><b>{frase(m.motivo)}</b><small>{momento(m.cuando)}</small></span><b className={m.cambio < 0 ? "baja" : "sube"}>{m.cambio > 0 ? "+" : "−"}{numero(Math.abs(m.cambio))}</b><span className="num suave">{numero(m.queda)}</span></li>)}
              </ul>
            </Ficha>
          )}
        </div>
      </div>

      {dialogo === "escanear" && (
        <Dialogo titulo={t("Escanear el código")} alCerrar={() => setDialogo(undefined)}>
          <Lector alLeer={(codigo) => { poner({ codigo }); setDialogo(undefined); return codigoValido(codigo); }} />
        </Dialogo>
      )}
      {dialogo === "etiqueta" && (
        <Dialogo titulo={t("Etiqueta")} alCerrar={() => setDialogo(undefined)}>
          <div className="etiqueta"><b>{p.nombre}</b><span>{p.presentacion}</span><CodigoDeBarras codigo={p.codigo} /></div>
          <div className="acciones al-final"><Boton icono="imprimir" onClick={() => print()}>{t("Imprimir")}</Boton></div>
        </Dialogo>
      )}
      {dialogo === "borrar" && (
        <Dialogo titulo={t("Borrar {n}", { n: p.nombre })} alCerrar={() => setDialogo(undefined)}>
          <p>{t("Sale de tu lista y de tu tienda. Los pedidos que ya lo tienen no cambian.")}</p>
          <div className="acciones al-final">
            <Boton onClick={() => setDialogo(undefined)}>{t("Ahora no")}</Boton>
            <Boton tipo="peligro" icono="borrar" onClick={() => { avisar(t("Se borró {nombre}", { nombre: p.nombre }), borrarProductos([p.id])); router.push("/mayorista/productos"); }}>{t("Borrar")}</Boton>
          </div>
        </Dialogo>
      )}
    </form>
  );
}
