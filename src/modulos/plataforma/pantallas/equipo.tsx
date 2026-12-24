"use client";

import { useState } from "react";
import { Boton, Campo, Dialogo, Encabezado, Ficha, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { ROLES } from "@/base/permisos.ts";
import { useSesion } from "@/base/sesion.tsx";
import type { Rol } from "@/base/tipos.ts";

const OPCIONES = Object.entries(ROLES) as [Rol, (typeof ROLES)[Rol]][];

export function Equipo() {
  const { empresa, personas, cambiarRol, invitar } = useSesion();
  const [invitando, setInvitando] = useState(false);
  const duenios = personas.filter((p) => p.rol === "duenio").length;
  return (
    <>
      <Encabezado titulo="Equipo" bajada={`Quién entra al panel de ${empresa.nombre} y qué puede hacer.`}>
        <Boton tipo="principal" onClick={() => setInvitando(true)}>Sumar a alguien</Boton>
      </Encabezado>
      {personas.length === 0 ? (
        <Vacio titulo="Todavía no hay nadie">Sumá a la persona que va a manejar el panel.</Vacio>
      ) : (
        <Tabla
          nombre="Equipo"
          filas={personas}
          clave={(p) => p.id}
          columnas={[
            { titulo: "Persona", movil: "titulo", celda: (p) => <span><b>{p.nombre}</b><small>{p.mail}</small></span> },
            {
              titulo: "Rol",
              celda: (p) => (
                <select aria-label={`Rol de ${p.nombre}`} value={p.rol} disabled={p.rol === "duenio" && duenios === 1} onChange={(e) => cambiarRol(p.id, e.target.value as Rol)}>
                  {OPCIONES.map(([id, r]) => <option key={id} value={id}>{r.nombre}</option>)}
                </select>
              ),
            },
            { titulo: "Qué puede hacer", movil: "oculta", celda: (p) => <span className="suave">{ROLES[p.rol].detalle}</span> },
          ]}
        />
      )}
      <Ficha titulo="Los tres roles">
        <dl className="roles">{OPCIONES.map(([id, r]) => <div key={id}><dt>{r.nombre}</dt><dd>{r.detalle}</dd></div>)}</dl>
      </Ficha>
      {invitando && (
        <Dialogo titulo="Sumar a alguien" alCerrar={() => setInvitando(false)}>
          <form
            className="formulario"
            onSubmit={(e) => {
              e.preventDefault();
              const datos = new FormData(e.currentTarget);
              const mail = String(datos.get("mail"));
              invitar({ id: `${empresa.id}-${mail}`, empresaId: empresa.id, nombre: String(datos.get("nombre")), mail, rol: datos.get("rol") as Rol });
              setInvitando(false);
            }}
          >
            <Campo etiqueta="Nombre"><input name="nombre" required autoFocus /></Campo>
            <Campo etiqueta="Mail" ayuda="Es una muestra: no se envía ninguna invitación."><input name="mail" type="email" required /></Campo>
            <Campo etiqueta="Rol"><select name="rol" defaultValue="vendedor">{OPCIONES.map(([id, r]) => <option key={id} value={id}>{r.nombre}</option>)}</select></Campo>
            <div className="acciones">
              <Boton onClick={() => setInvitando(false)}>Ahora no</Boton>
              <Boton tipo="principal" type="submit">Sumar</Boton>
            </div>
          </form>
        </Dialogo>
      )}
    </>
  );
}
