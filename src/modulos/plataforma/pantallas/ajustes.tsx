"use client";

import type { CSSProperties } from "react";
import { Campo, Encabezado, Ficha, Inicial, Llave } from "@/base/diseno/piezas.tsx";
import { numero, plata } from "@/base/formato.ts";
import type { Modulo } from "@/base/modulos.ts";
import { useSesion } from "@/base/sesion.tsx";
import type { Empresa, Moneda } from "@/base/tipos.ts";
import { Colores } from "./empresas.tsx";

const ENTREGAS = ["Reparto propio", "Retiro en depósito", "Retiro en local", "Transporte a cargo del cliente"];
const PAGOS = ["Transferencia", "Efectivo", "Cheque"];
const soloNumeros = (v: string) => Number(v.replace(/\D/g, ""));

export function Ajustes({ modulos }: { modulos: Modulo[] }) {
  const { empresa, ajustar } = useSesion();
  const usa = (id: Modulo["id"]) => empresa.modulos.includes(id);
  const alternar = (campo: "entregas" | "pagos", texto: string, prendida: boolean) =>
    ajustar({ [campo]: prendida ? [...empresa[campo], texto] : empresa[campo].filter((x) => x !== texto) } as Partial<Empresa>);

  return (
    <>
      <Encabezado titulo="Ajustes" bajada="Los cambios se aplican al momento en todo el panel." />
      <div className="dos ancha-izquierda">
        <div className="pila">
          <Ficha titulo="Tu marca">
            <div className="formulario">
              <Campo etiqueta="Nombre"><input value={empresa.nombre} onChange={(e) => ajustar({ nombre: e.target.value })} /></Campo>
              <Colores valor={empresa.color} alCambiar={(color) => ajustar({ color })} />
            </div>
          </Ficha>
          <Ficha titulo="Módulos">
            {modulos.map((m) => (
              <Llave key={m.id} etiqueta={m.nombre} detalle={m.resumen} prendida={usa(m.id)} alCambiar={(v) => ajustar({ modulos: v ? [...empresa.modulos, m.id] : empresa.modulos.filter((x) => x !== m.id) })} />
            ))}
          </Ficha>
          {usa("mayorista") && (
            <Ficha titulo="Venta mayorista">
              <div className="formulario en-dos">
                <Campo etiqueta="Moneda">
                  <select value={empresa.moneda} onChange={(e) => ajustar({ moneda: e.target.value as Moneda })}><option value="ARS">Pesos</option><option value="USD">Dólares</option></select>
                </Campo>
                <Campo etiqueta="Compra mínima" ayuda={empresa.compraMinima ? `Nadie envía un pedido de menos de ${plata(empresa.compraMinima, empresa.moneda)}.` : "Sin mínimo."}>
                  <input inputMode="numeric" value={empresa.compraMinima ? numero(empresa.compraMinima) : ""} placeholder="0" onChange={(e) => ajustar({ compraMinima: soloNumeros(e.target.value) })} />
                </Campo>
                <fieldset><legend>Formas de entrega</legend>{ENTREGAS.map((x) => <Llave key={x} etiqueta={x} prendida={empresa.entregas.includes(x)} alCambiar={(v) => alternar("entregas", x, v)} />)}</fieldset>
                <fieldset><legend>Formas de pago</legend>{PAGOS.map((x) => <Llave key={x} etiqueta={x} prendida={empresa.pagos.includes(x)} alCambiar={(v) => alternar("pagos", x, v)} />)}</fieldset>
              </div>
            </Ficha>
          )}
          {usa("precios") && (
            <Ficha titulo="Alertas de precio">
              <Campo etiqueta={`Avisar cuando baje más de ${empresa.toleranciaPrecio} %`} ayuda="Con 0 % avisamos por cualquier diferencia, incluso centavos.">
                <input type="range" min={0} max={15} value={empresa.toleranciaPrecio} onChange={(e) => ajustar({ toleranciaPrecio: Number(e.target.value) })} />
              </Campo>
            </Ficha>
          )}
        </div>
        <Ficha titulo="Así te ven tus clientes" className="pegada">
          <div className="muestra-tienda" style={{ "--marca": empresa.color } as CSSProperties}>
            <div><Inicial nombre={empresa.nombre} color={empresa.color} /><b>{empresa.nombre || "Tu empresa"}</b></div>
            <p>Lista mayorista</p>
            <span className="enviar">Enviar mi pedido</span>
          </div>
          <p className="suave">{empresa.direccion}.shiuf.io</p>
        </Ficha>
      </div>
    </>
  );
}
