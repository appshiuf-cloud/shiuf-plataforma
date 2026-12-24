"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAviso } from "@/base/diseno/aviso.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Esmalte } from "@/base/diseno/icono.tsx";
import { CampoNumero } from "@/base/diseno/numero.tsx";
import { Boton, BotonEnlace, Buscador, Campo, Dialogo, Encabezado, Estado, Ficha, Filtros, Inicial, Llave, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { coincide } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "../estado.tsx";
import { ESTADOS, clienteVacio, deudaDe, totalDe } from "../logica.ts";
import type { Cliente } from "../tipos.ts";

export function Clientes() {
  const { t, plata, cuantos } = useTexto();
  const router = useRouter();
  const avisar = useAviso();
  const { empresa } = useSesion();
  const { clientes, pedidos, guardarCliente } = useMayorista();
  const [filtro, setFiltro] = useState<"todos" | "esperan" | "deben">("todos");
  const [busqueda, setBusqueda] = useState("");
  const [creando, setCreando] = useState(false);
  const deuda = (id: string) => deudaDe(pedidos.filter((p) => p.clienteId === id));
  const esperan = clientes.filter((c) => !c.aprobado);
  const deben = clientes.filter((c) => deuda(c.id) > 0);
  const visibles = { todos: clientes, esperan, deben }[filtro].filter((c) => coincide(`${c.nombre} ${c.contacto} ${c.localidad}`, busqueda));
  return (
    <>
      <Encabezado titulo={t("Clientes")} bajada={clientes.length ? (esperan.length ? `${cuantos(esperan.length, "pidió acceso y espera tu respuesta", "pidieron acceso y esperan tu respuesta")}.` : t("Todos tienen acceso a tu lista.")) : undefined}>
        <Boton tipo="principal" onClick={() => setCreando(true)}>{t("Cargar un cliente")}</Boton>
      </Encabezado>
      {clientes.length === 0 ? (
        <Vacio titulo={t("Todavía no tenés clientes cargados")}>{t("Cargalos vos o pasales la dirección de tu tienda para que pidan acceso.")}</Vacio>
      ) : (
        <>
          <div className="barra">
            <Filtros nombre={t("Clientes")} valor={filtro} alCambiar={setFiltro} opciones={[{ id: "todos", texto: t("Todos"), cantidad: clientes.length }, { id: "esperan", texto: t("Esperan acceso"), cantidad: esperan.length }, { id: "deben", texto: t("Con deuda"), cantidad: deben.length }]} />
            <Buscador valor={busqueda} alCambiar={setBusqueda} texto={t("Buscar por nombre o localidad")} />
          </div>
          {visibles.length === 0 ? <Vacio titulo={t("Nada con ese filtro")}>{t("Probá con otra palabra o sacá algún filtro.")}</Vacio> : (
            <Tabla
              nombre={t("Clientes")}
              filas={visibles}
              clave={(c) => c.id}
              columnas={[
                { titulo: t("Cliente"), movil: "titulo", celda: (c) => <span className="con-marca"><Inicial nombre={c.nombre} color="#5b3ad8" /><span><Enlace href={`/mayorista/clientes/${c.id}`} className="fila-link">{c.nombre}</Enlace><small>{c.contacto}</small></span></span> },
                { titulo: t("Localidad"), celda: (c) => c.localidad },
                { titulo: t("Descuento"), numero: true, celda: (c) => (c.descuento ? `${c.descuento} %` : <span className="suave">{t("Sin descuento")}</span>) },
                { titulo: t("Pedidos"), numero: true, movil: "oculta", celda: (c) => pedidos.filter((p) => p.clienteId === c.id && p.estado !== "cancelado").length },
                { titulo: t("Debe"), numero: true, celda: (c) => (deuda(c.id) ? <b className="mal-texto">{plata(deuda(c.id))}</b> : <span className="suave">{t("Al día")}</span>) },
                { titulo: t("Acceso"), celda: (c) => (c.aprobado ? <Estado tono="bien">{t("Con acceso")}</Estado> : <Boton onClick={() => { guardarCliente({ ...c, aprobado: true }); avisar(t("{nombre} ya puede ver tu lista", { nombre: c.nombre }), () => guardarCliente(c)); }}>{t("Dar acceso")}</Boton>) },
              ]}
            />
          )}
        </>
      )}
      {creando && <FormularioCliente inicial={clienteVacio(empresa.id)} alCerrar={() => setCreando(false)} alGuardar={(c) => { const id = guardarCliente(c); avisar(t("{nombre} quedó cargado", { nombre: c.nombre })); router.push(`/mayorista/clientes/${id}`); }} />}
    </>
  );
}

export function FichaCliente({ id }: { id: string }) {
  const { t, plata, momento } = useTexto();
  const avisar = useAviso();
  const { clientes, pedidos, guardarCliente } = useMayorista();
  const [editando, setEditando] = useState(false);
  const cliente = clientes.find((c) => c.id === id);
  if (!cliente) return <Vacio titulo={t("No encontramos ese cliente")} accion={<BotonEnlace href="/mayorista/clientes" icono="volver">{t("Ver los clientes")}</BotonEnlace>}>{t("Puede ser de otra empresa o estar borrado.")}</Vacio>;
  const suyos = pedidos.filter((p) => p.clienteId === id);
  const comprado = suyos.filter((p) => p.estado !== "cancelado").reduce((s, p) => s + totalDe(p), 0);
  const deuda = deudaDe(suyos);
  return (
    <>
      <Encabezado titulo={cliente.nombre} bajada={[cliente.contacto, cliente.localidad].filter(Boolean).join(", ")} volver={{ ruta: "/mayorista/clientes", texto: t("Clientes") }}>
        <Boton icono="editar" onClick={() => setEditando(true)}>{t("Editar")}</Boton>
        {!cliente.aprobado && <Boton tipo="principal" onClick={() => { guardarCliente({ ...cliente, aprobado: true }); avisar(t("{nombre} ya puede ver tu lista", { nombre: cliente.nombre })); }}>{t("Dar acceso")}</Boton>}
      </Encabezado>
      <div className="cifras">
        <div><Esmalte nombre="pedidos" color="violeta" grande /><span><b>{plata(comprado)}</b><small>{t("Compró en total")}</small></span></div>
        <div><Esmalte nombre="pago" color={deuda ? "tinta" : "agua"} grande /><span><b>{deuda ? plata(deuda) : t("Al día")}</b><small>{t("Debe")}</small></span></div>
        <div><Esmalte nombre="clientes" color="azul" grande /><span><b>{cliente.descuento} %</b><small>{t("Su descuento")}</small></span></div>
      </div>
      <div className="dos ancha-izquierda">
        <section>
          {suyos.length === 0 ? <Ficha><Vacio titulo={t("Todavía no pidió nada")}>{t("Sus pedidos van a aparecer acá.")}</Vacio></Ficha> : (
            <Tabla
              nombre={t("Pedidos")}
              filas={suyos}
              clave={(p) => p.codigo}
              columnas={[
                { titulo: t("Pedido"), movil: "titulo", celda: (p) => <Enlace href={`/mayorista/pedidos/${p.codigo}`} className="fila-link">{t("Pedido {n}", { n: p.codigo })}</Enlace> },
                { titulo: t("Entró"), celda: (p) => momento(p.cuando) },
                { titulo: t("Estado"), celda: (p) => <Estado tono={ESTADOS[p.estado].tono}>{t(ESTADOS[p.estado].nombre)}</Estado> },
                { titulo: t("Total"), numero: true, celda: (p) => <b>{plata(totalDe(p))}</b> },
              ]}
            />
          )}
        </section>
        <Ficha titulo={t("Datos")}>
          <dl className="datos">
            <dt>Mail</dt><dd>{cliente.mail || t("Sin cargar")}</dd>
            <dt>{t("Teléfono")}</dt><dd>{cliente.telefono || t("Sin cargar")}</dd>
            <dt>{t("Dirección")}</dt><dd>{cliente.direccion || t("Sin cargar")}</dd>
            <dt>CUIT</dt><dd>{cliente.cuit || t("Sin cargar")}</dd>
          </dl>
          {cliente.nota && <p className="aviso">{cliente.nota}</p>}
          <Llave etiqueta={t("Puede ver tu lista y pedir")} prendida={cliente.aprobado} alCambiar={(aprobado) => guardarCliente({ ...cliente, aprobado })} />
        </Ficha>
      </div>
      {editando && <FormularioCliente inicial={cliente} alCerrar={() => setEditando(false)} alGuardar={(c) => { guardarCliente(c); setEditando(false); avisar(t("Cambios guardados")); }} />}
    </>
  );
}

function FormularioCliente({ inicial, alCerrar, alGuardar }: { inicial: Cliente; alCerrar: () => void; alGuardar: (c: Cliente) => void }) {
  const { t } = useTexto();
  const [c, setC] = useState(inicial);
  const texto = (campo: "nombre" | "contacto" | "mail" | "telefono" | "cuit" | "direccion" | "localidad" | "nota") => ({ value: c[campo], onChange: (e: { target: { value: string } }) => setC({ ...c, [campo]: e.target.value }) });
  return (
    <Dialogo titulo={inicial.id ? t("Editar cliente") : t("Cliente nuevo")} ancho alCerrar={alCerrar}>
      <form className="formulario en-dos" onSubmit={(e) => { e.preventDefault(); alGuardar({ ...c, nombre: c.nombre.trim() }); }}>
        <Campo etiqueta={t("Nombre del negocio")}><input required autoFocus {...texto("nombre")} /></Campo>
        <Campo etiqueta={t("Contacto")}><input {...texto("contacto")} /></Campo>
        <Campo etiqueta="Mail"><input type="email" {...texto("mail")} /></Campo>
        <Campo etiqueta={t("Teléfono")}><input type="tel" {...texto("telefono")} /></Campo>
        <Campo etiqueta={t("Dirección")}><input {...texto("direccion")} /></Campo>
        <Campo etiqueta={t("Localidad")}><input {...texto("localidad")} /></Campo>
        <Campo etiqueta="CUIT" ayuda={t("Para facturarle.")}><input inputMode="numeric" {...texto("cuit")} /></Campo>
        <CampoNumero etiqueta={t("Descuento")} signo="%" valor={c.descuento} alCambiar={(n) => setC({ ...c, descuento: Math.min(100, n) })} />
        <div className="entero"><Campo etiqueta={t("Nota interna")}><textarea rows={2} {...texto("nota")} /></Campo></div>
        <div className="acciones entero">
          <Boton onClick={alCerrar}>{t("Ahora no")}</Boton>
          <Boton tipo="principal" type="submit" disabled={!c.nombre.trim()}>{t("Guardar")}</Boton>
        </div>
      </form>
    </Dialogo>
  );
}
