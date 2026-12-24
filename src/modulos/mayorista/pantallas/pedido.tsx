"use client";

import { Boton, BotonEnlace, Encabezado, Ficha, Llave, Vacio } from "@/base/diseno/piezas.tsx";
import { plata } from "@/base/formato.ts";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "../estado.tsx";
import { CAMINO, ESTADOS, totales } from "../logica.ts";

export function DetallePedido({ codigo }: { codigo: string }) {
  const { empresa } = useSesion();
  const { pedidos, clientes, moverPedido, marcarPago } = useMayorista();
  const pedido = pedidos.find((p) => p.codigo === codigo);

  if (!pedido) {
    return (
      <Vacio titulo="No encontramos ese pedido" accion={<BotonEnlace href="/mayorista/pedidos" icono="volver">Ver todos los pedidos</BotonEnlace>}>
        Puede ser de otra empresa o haber cambiado el número.
      </Vacio>
    );
  }

  const cliente = clientes.find((c) => c.id === pedido.clienteId);
  const { subtotal, rebaja, total } = totales(pedido.renglones, pedido.descuento);
  const estado = ESTADOS[pedido.estado];
  const paso = CAMINO.indexOf(pedido.estado);
  const abierto = estado.siguiente !== undefined;

  return (
    <>
      <Encabezado
        titulo={cliente?.nombre ?? "Pedido"}
        bajada={`Pedido ${pedido.codigo}. Entró: ${pedido.cuando.toLowerCase()}.`}
        volver={{ ruta: "/mayorista/pedidos", texto: "Pedidos" }}
      >
        {abierto && <Boton onClick={() => moverPedido(codigo, "cancelado")}>Cancelar</Boton>}
        {estado.siguiente && (
          <Boton tipo="principal" onClick={() => moverPedido(codigo, estado.siguiente!)}>{estado.accion}</Boton>
        )}
      </Encabezado>

      {pedido.estado === "cancelado" ? (
        <p className="aviso">Este pedido está cancelado. No descuenta stock ni suma a las ventas.</p>
      ) : (
        <ol className="camino">
          {CAMINO.map((id, i) => (
            <li key={id} className={i < paso ? "hecho" : i === paso ? "actual" : undefined} aria-current={i === paso ? "step" : undefined}>
              {ESTADOS[id].nombre}
            </li>
          ))}
        </ol>
      )}

      <div className="dos">
        <Ficha titulo="Qué pidió">
          <ul className="renglones">
            {pedido.renglones.map((r) => (
              <li key={r.productoId}>
                <b>{r.cantidad}</b>
                <span>{r.nombre}<small>{plata(r.precio, empresa.moneda)} cada uno</small></span>
                <span className="num">{plata(r.precio * r.cantidad, empresa.moneda)}</span>
              </li>
            ))}
          </ul>
          <dl className="cuenta">
            {rebaja > 0 && (
              <>
                <dt>Subtotal</dt><dd>{plata(subtotal, empresa.moneda)}</dd>
                <dt>Su lista, {pedido.descuento} % menos</dt><dd>− {plata(rebaja, empresa.moneda)}</dd>
              </>
            )}
            <dt className="total">Total</dt><dd className="total">{plata(total, empresa.moneda)}</dd>
          </dl>
        </Ficha>
        <div className="pila">
          <Ficha titulo="Entrega y pago">
            <dl className="datos">
              <dt>Entrega</dt><dd>{pedido.entrega}</dd>
              <dt>Contacto</dt><dd>{cliente?.contacto}</dd>
              <dt>Localidad</dt><dd>{cliente?.localidad}</dd>
            </dl>
            <Llave etiqueta="Pagado" detalle={pedido.pagado ? "Ya cobraste este pedido." : pedido.estado === "entregado" ? "Queda como deuda del cliente." : "Si lo entregás sin cobrar, queda como deuda."} prendida={pedido.pagado} alCambiar={(v) => marcarPago(codigo, v)} />
          </Ficha>
        </div>
      </div>
    </>
  );
}
