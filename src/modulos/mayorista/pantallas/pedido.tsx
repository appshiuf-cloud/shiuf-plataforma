"use client";

import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { CampoNumero } from "@/base/diseno/numero.tsx";
import { Boton, BotonEnlace, Campo, Dialogo, Encabezado, Ficha, Llave, Vacio } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { FotoProducto } from "../portada.tsx";
import { useMayorista } from "../estado.tsx";
import { CAMINO, ESTADOS, totales } from "../logica.ts";
import type { Pedido } from "../tipos.ts";
import { Cuenta, EditorRenglones } from "./renglones.tsx";

export function DetallePedido({ codigo }: { codigo: string }) {
  const { t, plata, momento, frase, numero } = useTexto();
  const avisar = useAviso();
  const { empresa } = useSesion();
  const { pedidos, clientes, productos, moverPedido, cambiarPedido, editarRenglones } = useMayorista();
  const [dialogo, setDialogo] = useState<"editar" | "factura" | "cancelar">();
  const pedido = pedidos.find((p) => p.codigo === codigo);

  if (!pedido) {
    return (
      <Vacio titulo={t("No encontramos ese pedido")} accion={<BotonEnlace href="/mayorista/pedidos" icono="volver">{t("Ver todos los pedidos")}</BotonEnlace>}>
        {t("Puede ser de otra empresa o haber cambiado el número.")}
      </Vacio>
    );
  }

  const cliente = clientes.find((c) => c.id === pedido.clienteId);
  const cuenta = totales(pedido.renglones, pedido.descuento, pedido.envio);
  const estado = ESTADOS[pedido.estado];
  const paso = CAMINO.indexOf(pedido.estado);
  const abierto = estado.siguiente !== undefined;
  const unidades = pedido.renglones.reduce((s, r) => s + r.cantidad, 0);
  const controladas = Object.values(pedido.controlado).reduce((s, n) => s + n, 0);
  const peso = pedido.renglones.reduce((s, r) => s + (productos.find((p) => p.id === r.productoId)?.peso ?? 0) * r.cantidad, 0);

  return (
    <>
      <Encabezado
        titulo={cliente?.nombre ?? t("Pedido {n}", { n: codigo })}
        bajada={t("Pedido {n}. Entró: {cuando}.", { n: pedido.codigo, cuando: momento(pedido.cuando) })}
        volver={{ ruta: "/mayorista/pedidos", texto: t("Pedidos") }}
      >
        <Boton icono="imprimir" onClick={() => print()}>{t("Imprimir")}</Boton>
        {abierto && <Boton tipo="peligro" onClick={() => setDialogo("cancelar")}>{t("Cancelar")}</Boton>}
        {estado.siguiente && <Boton tipo="principal" onClick={() => { moverPedido(codigo, estado.siguiente!); avisar(t("Pedido {n}: {estado}", { n: codigo, estado: t(ESTADOS[estado.siguiente!].nombre) })); }}>{t(estado.accion!)}</Boton>}
      </Encabezado>

      {pedido.estado === "cancelado" ? (
        <p className="aviso separado">{t("Este pedido está cancelado. No descuenta stock ni suma a las ventas.")}</p>
      ) : (
        <ol className="camino">
          {CAMINO.map((id, i) => (
            <li key={id} className={i < paso ? "hecho" : i === paso ? "actual" : undefined} aria-current={i === paso ? "step" : undefined}>{t(ESTADOS[id].nombre)}</li>
          ))}
        </ol>
      )}

      <div className="dos ancha-izquierda">
        <div className="pila">
          <Ficha titulo={t("Qué pidió")} accion={abierto && <Boton icono="editar" onClick={() => setDialogo("editar")}>{t("Editar")}</Boton>}>
            <ul className="renglones con-foto">
              {pedido.renglones.map((r) => {
                const producto = productos.find((p) => p.id === r.productoId);
                return (
                  <li key={r.productoId}>
                    <b>{r.cantidad}</b>
                    {producto ? <FotoProducto producto={producto} /> : <span />}
                    <span>{r.nombre}<small>{t("{precio} cada uno", { precio: plata(r.precio) })}</small></span>
                    <span className="num">{plata(r.precio * r.cantidad)}</span>
                  </li>
                );
              })}
            </ul>
            <Cuenta {...cuenta} descuento={pedido.descuento} />
          </Ficha>
          <Ficha titulo={t("Preparación y envío")}>
            {(pedido.estado === "nuevo" || pedido.estado === "confirmado") && (
              <div className="control-resumen">
                <span><b>{controladas ? t("{van} de {total} bultos controlados", { van: controladas, total: unidades }) : t("Sin controlar todavía")}</b><small>{t("Con el escáner no se va nada de más ni de menos.")}</small></span>
                <BotonEnlace href={`/mayorista/escanear/${codigo}`} icono="escaner">{t("Preparar con escáner")}</BotonEnlace>
              </div>
            )}
            <dl className="datos">
              <dt>{t("Entrega")}</dt><dd>{t(pedido.entrega)}</dd>
              <dt>{t("Dirección")}</dt><dd>{[cliente?.direccion, cliente?.localidad].filter(Boolean).join(", ") || t("Sin cargar")}</dd>
              <dt>{t("Bultos y peso")}</dt><dd>{unidades}, {numero(peso / 1000)} kg</dd>
            </dl>
            <div className="formulario en-dos">
              <CampoNumero etiqueta={t("Costo de envío")} signo="$" valor={pedido.envio} alCambiar={(envio) => cambiarPedido(codigo, { envio })} ayuda={t("Se suma al total del cliente.")} />
              <Campo etiqueta={t("Número de seguimiento")}><input value={pedido.seguimiento} onChange={(e) => cambiarPedido(codigo, { seguimiento: e.target.value })} /></Campo>
            </div>
          </Ficha>
        </div>
        <div className="pila">
          <Ficha titulo={t("Cobro y factura")}>
            <Llave
              etiqueta={t("Pagado")}
              detalle={pedido.pagado ? t("Ya cobraste este pedido.") : pedido.estado === "entregado" ? t("Queda como deuda del cliente.") : t("Si lo entregás sin cobrar, queda como deuda.")}
              prendida={pedido.pagado}
              alCambiar={(pagado) => cambiarPedido(codigo, { pagado }, pagado ? "Marcado como pagado" : "Marcado sin cobrar")}
            />
            <div className="control-resumen">
              <span><b>{pedido.factura ? t("Factura {n}", { n: pedido.factura }) : t("Sin factura")}</b><small>{pedido.factura ? plata(cuenta.total) : t("Se hace con los datos del cliente y este total.")}</small></span>
              {!pedido.factura && pedido.estado !== "cancelado" && <Boton icono="factura" onClick={() => setDialogo("factura")}>{t("Facturar")}</Boton>}
            </div>
          </Ficha>
          {cliente && (
            <Ficha titulo={t("Cliente")} accion={<Enlace href={`/mayorista/clientes/${cliente.id}`} className="fila-link">{t("Ver su ficha")}</Enlace>}>
              <dl className="datos">
                <dt>{t("Contacto")}</dt><dd>{cliente.contacto}</dd>
                <dt>{t("Teléfono")}</dt><dd>{cliente.telefono}</dd>
                <dt>Mail</dt><dd>{cliente.mail}</dd>
              </dl>
              {cliente.nota && <p className="aviso">{cliente.nota}</p>}
            </Ficha>
          )}
          <Ficha titulo={t("Nota interna")}>
            <textarea rows={3} value={pedido.nota} onChange={(e) => cambiarPedido(codigo, { nota: e.target.value })} aria-label={t("Nota interna")} placeholder={t("El cliente no la ve.")} />
          </Ficha>
          <Ficha titulo={t("Historial")}>
            <ol className="historial">{pedido.historial.toReversed().map((h, i) => <li key={i}><b>{frase(h.texto)}</b><small>{momento(h.cuando)}</small></li>)}</ol>
          </Ficha>
        </div>
      </div>

      {dialogo === "editar" && <EditarPedido pedido={pedido} alCerrar={() => setDialogo(undefined)} alGuardar={(r) => { editarRenglones(codigo, r); setDialogo(undefined); avisar(t("Pedido actualizado. El stock ya se acomodó.")); }} />}
      {dialogo === "factura" && (
        <Dialogo titulo={t("Facturar")} alCerrar={() => setDialogo(undefined)}>
          <dl className="datos">
            <dt>{t("De")}</dt><dd>{empresa.nombre}</dd>
            <dt>{t("Para")}</dt><dd>{cliente?.nombre}</dd>
            <dt>CUIT</dt><dd>{cliente?.cuit || t("Consumidor final")}</dd>
            <dt>{t("Total")}</dt><dd>{plata(cuenta.total)}</dd>
          </dl>
          <p className="aviso">{t("Es una muestra: no se emite ninguna factura en ARCA.")}</p>
          <div className="acciones al-final">
            <Boton onClick={() => setDialogo(undefined)}>{t("Ahora no")}</Boton>
            <Boton tipo="principal" onClick={() => { cambiarPedido(codigo, { factura: `C 0001-${codigo.padStart(8, "0")}` }, "Factura de muestra"); setDialogo(undefined); }}>{t("Hacer la factura")}</Boton>
          </div>
        </Dialogo>
      )}
      {dialogo === "cancelar" && (
        <Dialogo titulo={t("Cancelar el pedido {n}", { n: codigo })} alCerrar={() => setDialogo(undefined)}>
          <p>{t("Los productos vuelven al stock y el cliente lo ve como cancelado. No se puede volver atrás.")}</p>
          <div className="acciones al-final">
            <Boton onClick={() => setDialogo(undefined)}>{t("Dejarlo como está")}</Boton>
            <Boton tipo="peligro" onClick={() => { moverPedido(codigo, "cancelado"); setDialogo(undefined); }}>{t("Cancelar el pedido")}</Boton>
          </div>
        </Dialogo>
      )}
    </>
  );
}

function EditarPedido({ pedido, alCerrar, alGuardar }: { pedido: Pedido; alCerrar: () => void; alGuardar: (r: Pedido["renglones"]) => void }) {
  const { t } = useTexto();
  const [renglones, setRenglones] = useState(pedido.renglones);
  const validos = renglones.filter((r) => r.cantidad > 0);
  return (
    <Dialogo titulo={t("Editar lo pedido")} ancho alCerrar={alCerrar}>
      <EditorRenglones renglones={renglones} alCambiar={setRenglones} />
      <Cuenta {...totales(validos, pedido.descuento, pedido.envio)} descuento={pedido.descuento} />
      <div className="acciones al-final">
        <Boton onClick={alCerrar}>{t("Ahora no")}</Boton>
        <Boton tipo="principal" disabled={!validos.length} onClick={() => alGuardar(validos)}>{t("Guardar cambios")}</Boton>
      </div>
    </Dialogo>
  );
}
