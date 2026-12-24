"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { CampoNumero } from "@/base/diseno/numero.tsx";
import { Boton, BotonEnlace, Campo, Encabezado, Ficha, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "../estado.tsx";
import { totales } from "../logica.ts";
import type { Renglon } from "../tipos.ts";
import { Cuenta, EditorRenglones } from "./renglones.tsx";

/** Para el pedido que llega por teléfono o en el mostrador. */
export function PedidoNuevo() {
  const { t } = useTexto();
  const router = useRouter();
  const avisar = useAviso();
  const { empresa } = useSesion();
  const { clientes, crearPedido } = useMayorista();
  const [clienteId, setClienteId] = useState(clientes[0]?.id ?? "");
  const [descuento, setDescuento] = useState(clientes[0]?.descuento ?? 0);
  const [renglones, setRenglones] = useState<Renglon[]>([]);
  const [entrega, setEntrega] = useState(empresa.entregas[0] ?? "");
  const [nota, setNota] = useState("");
  if (!clientes.length) return <Vacio titulo={t("Primero hace falta un cliente")} accion={<BotonEnlace href="/mayorista/clientes" tipo="principal">{t("Cargar un cliente")}</BotonEnlace>}>{t("El pedido queda a su nombre, con su descuento.")}</Vacio>;
  const validos = renglones.filter((r) => r.cantidad > 0);
  return (
    <>
      <Encabezado titulo={t("Pedido nuevo")} volver={{ ruta: "/mayorista/pedidos", texto: t("Pedidos") }}>
        <Boton tipo="principal" disabled={!validos.length} onClick={() => { const codigo = crearPedido({ clienteId, entrega, renglones: validos, descuento, nota }, "Cargado desde el panel"); avisar(t("Pedido {n} creado", { n: codigo })); router.push(`/mayorista/pedidos/${codigo}`); }}>{t("Crear pedido")}</Boton>
      </Encabezado>
      <div className="dos ancha-izquierda">
        <Ficha titulo={t("Qué lleva")}>
          <EditorRenglones renglones={renglones} alCambiar={setRenglones} />
          {validos.length > 0 ? <Cuenta {...totales(validos, descuento)} descuento={descuento} /> : <p className="suave con-aire">{t("Buscá un producto para empezar.")}</p>}
        </Ficha>
        <Ficha titulo={t("Para quién")}>
          <div className="formulario">
            <Campo etiqueta={t("Cliente")}>
              <select value={clienteId} onChange={(e) => { setClienteId(e.target.value); setDescuento(clientes.find((c) => c.id === e.target.value)?.descuento ?? 0); }}>{clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
            </Campo>
            <CampoNumero etiqueta={t("Descuento")} signo="%" valor={descuento} alCambiar={(n) => setDescuento(Math.min(100, n))} />
            <Campo etiqueta={t("Entrega")}><select value={entrega} onChange={(e) => setEntrega(e.target.value)}>{empresa.entregas.map((x) => <option key={x} value={x}>{t(x)}</option>)}</select></Campo>
            <Campo etiqueta={t("Nota")}><textarea rows={3} value={nota} onChange={(e) => setNota(e.target.value)} /></Campo>
          </div>
        </Ficha>
      </div>
    </>
  );
}
