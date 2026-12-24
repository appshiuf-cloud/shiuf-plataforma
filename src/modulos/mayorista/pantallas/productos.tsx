"use client";

import { useState } from "react";
import { Boton, Buscador, Dialogo, Encabezado, Estado, Filtros, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide, cuantos, plata } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { DibujoEnvase } from "../envase.tsx";
import { useMayorista } from "../estado.tsx";
import { PRODUCTOS } from "../ejemplo.ts";
import type { Producto } from "../tipos.ts";

const POCO = 10;

function stockDe(p: Producto) {
  if (p.stock === null) return <span className="suave">Sin control</span>;
  if (p.stock === 0) return <Estado tono="mal">Agotado</Estado>;
  if (p.stock <= POCO) return <Estado tono="espera">Quedan {p.stock}</Estado>;
  return p.stock;
}

export function Productos() {
  const { empresa } = useSesion();
  const { productos, cambiarProducto } = useMayorista();
  const [rubro, setRubro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [importando, setImportando] = useState(false);
  const rubros = [...new Set(productos.map((p) => p.rubro))];
  const visibles = productos.filter((p) => (rubro === "todos" || p.rubro === rubro) && coincide(p.nombre, busqueda));
  const agotados = productos.filter((p) => p.stock === 0).length;

  return (
    <>
      <Encabezado
        titulo="Productos"
        bajada={productos.length ? `${cuantos(productos.length, "producto", "productos")} en tu lista${agotados ? `, ${cuantos(agotados, "agotado", "agotados")}` : ""}.` : undefined}
      >
        {productos.length > 0 && <Boton icono="excel" onClick={() => setImportando(true)}>Importar Excel</Boton>}
      </Encabezado>
      {productos.length === 0 ? (
        <Vacio titulo="Tu lista está vacía" accion={<Boton tipo="principal" onClick={() => setImportando(true)}>Importar mi Excel</Boton>}>
          Subí la planilla que ya usás. Antes de guardar te mostramos cómo queda cada columna.
        </Vacio>
      ) : (
        <>
          <div className="barra">
            <Filtros nombre="Rubro" valor={rubro} alCambiar={setRubro} opciones={[{ id: "todos", texto: "Todos" }, ...rubros.map((r) => ({ id: r, texto: r }))]} />
            <Buscador valor={busqueda} alCambiar={setBusqueda} texto="Buscar producto" />
          </div>
          {visibles.length === 0 ? (
            <Vacio titulo="No hay productos con ese nombre">Revisá cómo está escrito o elegí otro rubro.</Vacio>
          ) : (
            <Tabla
              nombre="Productos"
              filas={visibles}
              clave={(p) => p.id}
              columnas={[
                {
                  titulo: "Producto",
                  movil: "titulo",
                  celda: (p) => (
                    <span className="con-dibujo">
                      <DibujoEnvase envase={p.envase} tinte={p.tinte} />
                      <span><b>{p.nombre}</b><small>{p.presentacion}</small></span>
                    </span>
                  ),
                },
                { titulo: "Rubro", movil: "oculta", celda: (p) => p.rubro },
                { titulo: "Stock", celda: stockDe },
                { titulo: "Precio", numero: true, celda: (p) => <b>{plata(p.precio, empresa.moneda)}</b> },
                {
                  titulo: "En la tienda",
                  celda: (p) => (
                    <label className="llave sola">
                      <input type="checkbox" role="switch" aria-label={`Mostrar ${p.nombre} en la tienda`} checked={p.visible} onChange={(e) => cambiarProducto(p.id, { visible: e.target.checked })} />
                    </label>
                  ),
                },
              ]}
            />
          )}
        </>
      )}
      {importando && <Importar alCerrar={() => setImportando(false)} />}
    </>
  );
}

function Importar({ alCerrar }: { alCerrar: () => void }) {
  const { empresa } = useSesion();
  const { productos, sumarProductos } = useMayorista();
  const lote = PRODUCTOS.filter((p) => p.empresaId === "anden").slice(0, 6);
  const nuevos = lote
    .map((p) => ({ ...p, id: `${empresa.id}-${p.id}`, empresaId: empresa.id }))
    .filter((p) => !productos.some((x) => x.nombre === p.nombre));

  return (
    <Dialogo titulo="Importar Excel" alCerrar={alCerrar}>
      <p>Reconocimos tres columnas. Revisá que cada una vaya donde corresponde.</p>
      <ul className="mapa">
        <li><span>Descripción</span><b>Producto</b></li>
        <li><span>Mayorista s/IVA</span><b>Precio</b></li>
        <li><span>Exist.</span><b>Stock</b></li>
      </ul>
      <p className="suave">
        Es una muestra: usa una planilla de ejemplo con {lote.length} productos.{" "}
        {nuevos.length ? `Se suman ${nuevos.length}.` : "Ya están todos en tu lista."}
      </p>
      <div className="acciones">
        <Boton onClick={alCerrar}>Ahora no</Boton>
        <Boton tipo="principal" disabled={!nuevos.length} onClick={() => { sumarProductos(nuevos); alCerrar(); }}>Sumar a mi lista</Boton>
      </div>
    </Dialogo>
  );
}
