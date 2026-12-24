"use client";

import { useState, type CSSProperties } from "react";
import { volverAEmpezar } from "@/base/almacen.ts";
import { Apariencia } from "@/base/diseno/apariencia.tsx";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { CampoNumero } from "@/base/diseno/numero.tsx";
import { Boton, BotonEnlace, Campo, Dialogo, Encabezado, Ficha, Inicial, Llave, Pestanias } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import type { Modulo } from "@/base/modulos.ts";
import { useSesion } from "@/base/sesion.tsx";
import type { Empresa } from "@/base/tipos.ts";
import { Colores } from "./empresas.tsx";

const ENTREGAS = ["Reparto propio", "Retiro en depósito", "Retiro en local", "Transporte a cargo del cliente"];
const PAGOS = ["Transferencia", "Efectivo", "Cheque"];

export function Ajustes({ modulos }: { modulos: Modulo[] }) {
  const { t, plata } = useTexto();
  const avisar = useAviso();
  const { empresa, ajustar } = useSesion();
  const [seccion, setSeccion] = useState("negocio");
  const [borrando, setBorrando] = useState(false);
  const usa = (id: Modulo["id"]) => empresa.modulos.includes(id);
  const alternar = (campo: "entregas" | "pagos", texto: string, prendida: boolean) =>
    ajustar({ [campo]: prendida ? [...empresa[campo], texto] : empresa[campo].filter((x) => x !== texto) } as Partial<Empresa>);

  return (
    <>
      <Encabezado titulo={t("Ajustes")} bajada={t("Los cambios se aplican al momento en todo el panel.")}>
        <BotonEnlace href="/conexiones" icono="conexiones">{t("Ver las conexiones")}</BotonEnlace>
      </Encabezado>
      <Pestanias
        nombre={t("Ajustes")}
        valor={seccion}
        alCambiar={setSeccion}
        lista={[
          { id: "negocio", texto: t("Tu negocio") },
          ...(usa("mayorista") ? [{ id: "venta", texto: t("Venta") }] : []),
          ...(usa("precios") ? [{ id: "precios", texto: t("Alertas") }] : []),
          { id: "modulos", texto: t("Módulos") },
          { id: "apariencia", texto: t("Apariencia") },
        ]}
      />
      {seccion === "negocio" && (
        <div className="dos ancha-izquierda">
          <Ficha titulo={t("Tu marca")}>
            <div className="formulario en-dos">
              <Campo etiqueta={t("Nombre")}><input value={empresa.nombre} onChange={(e) => ajustar({ nombre: e.target.value })} /></Campo>
              <Campo etiqueta="Mail" ayuda={t("Lo ven tus clientes en la tienda.")}><input type="email" value={empresa.mail} onChange={(e) => ajustar({ mail: e.target.value })} /></Campo>
              <Campo etiqueta={t("Teléfono")}><input type="tel" value={empresa.telefono} onChange={(e) => ajustar({ telefono: e.target.value })} /></Campo>
              <div className="entero"><Colores valor={empresa.color} alCambiar={(color) => ajustar({ color })} /></div>
            </div>
          </Ficha>
          <Ficha titulo={t("Así te ven tus clientes")}>
            <div className="muestra-tienda" style={{ "--marca": empresa.color } as CSSProperties}>
              <div><Inicial nombre={empresa.nombre} color={empresa.color} /><b>{empresa.nombre || t("Tu empresa")}</b></div>
              <p>{t("Lista mayorista")}</p>
              <span className="enviar">{t("Enviar mi pedido")}</span>
            </div>
            <p className="suave">{empresa.direccion}.shiuf.io</p>
          </Ficha>
        </div>
      )}
      {seccion === "venta" && (
        <div className="dos">
          <Ficha titulo={t("Pedidos")}>
            <div className="formulario">
              <CampoNumero etiqueta={t("Compra mínima")} signo="$" valor={empresa.compraMinima} alCambiar={(compraMinima) => ajustar({ compraMinima })} ayuda={empresa.compraMinima ? t("Nadie envía un pedido de menos de {monto}.", { monto: plata(empresa.compraMinima) }) : t("Sin mínimo.")} />
              <CampoNumero etiqueta={t("Dólar para tu lista")} signo="$" valor={empresa.dolar} alCambiar={(dolar) => ajustar({ dolar })} ayuda={t("Con esto pasan a pesos los productos que cargás en dólares.")} />
              <Llave etiqueta={t("Los precios incluyen IVA")} detalle={t("Se aclara en la tienda y en la factura.")} prendida={empresa.ivaIncluido} alCambiar={(ivaIncluido) => ajustar({ ivaIncluido })} />
            </div>
          </Ficha>
          <Ficha titulo={t("Formas de entrega")}>{ENTREGAS.map((x) => <Llave key={x} etiqueta={t(x)} prendida={empresa.entregas.includes(x)} alCambiar={(v) => alternar("entregas", x, v)} />)}</Ficha>
          <Ficha titulo={t("Formas de pago")}>{PAGOS.map((x) => <Llave key={x} etiqueta={t(x)} prendida={empresa.pagos.includes(x)} alCambiar={(v) => alternar("pagos", x, v)} />)}</Ficha>
        </div>
      )}
      {seccion === "precios" && (
        <Ficha titulo={t("Alertas de precio")} className="media">
          <Campo etiqueta={t("Avisar cuando baje más de {n} %", { n: empresa.toleranciaPrecio })} ayuda={t("Con 0 % avisamos por cualquier diferencia, incluso centavos.")}>
            <input type="range" min={0} max={15} value={empresa.toleranciaPrecio} onChange={(e) => ajustar({ toleranciaPrecio: Number(e.target.value) })} />
          </Campo>
        </Ficha>
      )}
      {seccion === "modulos" && (
        <Ficha titulo={t("Módulos")} className="media">
          {modulos.map((m) => <Llave key={m.id} etiqueta={m.nombre} detalle={t(m.resumen)} prendida={usa(m.id)} alCambiar={(v) => ajustar({ modulos: v ? [...empresa.modulos, m.id] : empresa.modulos.filter((x) => x !== m.id) })} />)}
        </Ficha>
      )}
      {seccion === "apariencia" && (
        <div className="dos">
          <Ficha titulo={t("Tema e idioma")}><Apariencia grande /><p className="suave con-aire">{t("Es tu preferencia: no cambia la de los demás.")}</p></Ficha>
          <Ficha titulo={t("Datos de la muestra")}>
            <p className="suave">{t("Lo que cargás queda guardado solo en este navegador.")}</p>
            <div className="acciones con-aire"><Boton icono="repetir" onClick={() => setBorrando(true)}>{t("Volver a empezar")}</Boton></div>
          </Ficha>
        </div>
      )}
      {borrando && (
        <Dialogo titulo={t("Volver a empezar")} alCerrar={() => setBorrando(false)}>
          <p>{t("Se borra lo que cargaste en esta muestra y vuelven los datos de ejemplo.")}</p>
          <div className="acciones al-final">
            <Boton onClick={() => setBorrando(false)}>{t("Ahora no")}</Boton>
            <Boton tipo="peligro" onClick={() => { volverAEmpezar(); setBorrando(false); avisar(t("Volvieron los datos de ejemplo")); }}>{t("Volver a empezar")}</Boton>
          </div>
        </Dialogo>
      )}
    </>
  );
}
