"use client";

import { useState } from "react";
import { Boton, Campo, Dialogo, Encabezado, Ficha, Inicial, Tabla, Vacio } from "@/base/diseno/piezas.tsx";
import { ROLES } from "@/base/permisos.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import type { Rol } from "@/base/tipos.ts";

const OPCIONES = Object.entries(ROLES) as [Rol, (typeof ROLES)[Rol]][];

export function Equipo() {
  const { t } = useTexto();
  const { empresa, personas, cambiarRol, invitar } = useSesion();
  const [invitando, setInvitando] = useState(false);
  const duenios = personas.filter((p) => p.rol === "duenio").length;
  return (
    <>
      <Encabezado titulo={t("Equipo")} bajada={t("Quién entra al panel de {empresa} y qué puede hacer.", { empresa: empresa.nombre })}>
        <Boton tipo="principal" onClick={() => setInvitando(true)}>{t("Sumar a alguien")}</Boton>
      </Encabezado>
      {personas.length === 0 ? (
        <Vacio titulo={t("Todavía no hay nadie")}>{t("Sumá a la persona que va a manejar el panel.")}</Vacio>
      ) : (
        <Tabla
          nombre={t("Equipo")}
          filas={personas}
          clave={(p) => p.id}
          columnas={[
            { titulo: t("Persona"), movil: "titulo", celda: (p) => <span className="con-marca"><Inicial nombre={p.nombre.split(" ")[0]} color="#0b5c6c" /><span><b>{p.nombre}</b><small>{p.mail}</small></span></span> },
            {
              titulo: t("Rol"),
              celda: (p) => (
                <select aria-label={t("Rol de {nombre}", { nombre: p.nombre })} value={p.rol} disabled={p.rol === "duenio" && duenios === 1} onChange={(e) => cambiarRol(p.id, e.target.value as Rol)}>
                  {OPCIONES.map(([id, r]) => <option key={id} value={id}>{t(r.nombre)}</option>)}
                </select>
              ),
            },
            { titulo: t("Qué puede hacer"), movil: "oculta", celda: (p) => <span className="suave">{t(ROLES[p.rol].detalle)}</span> },
          ]}
        />
      )}
      <Ficha titulo={t("Los tres roles")}>
        <dl className="roles">{OPCIONES.map(([id, r]) => <div key={id}><dt>{t(r.nombre)}</dt><dd>{t(r.detalle)}</dd></div>)}</dl>
      </Ficha>
      {invitando && (
        <Dialogo titulo={t("Sumar a alguien")} alCerrar={() => setInvitando(false)}>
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
            <Campo etiqueta={t("Nombre")}><input name="nombre" required autoFocus /></Campo>
            <Campo etiqueta={t("Mail")} ayuda={t("Es una muestra: no se envía ninguna invitación.")}><input name="mail" type="email" required /></Campo>
            <Campo etiqueta={t("Rol")}><select name="rol" defaultValue="vendedor">{OPCIONES.map(([id, r]) => <option key={id} value={id}>{t(r.nombre)}</option>)}</select></Campo>
            <div className="acciones">
              <Boton onClick={() => setInvitando(false)}>{t("Ahora no")}</Boton>
              <Boton tipo="principal" type="submit">{t("Sumar")}</Boton>
            </div>
          </form>
        </Dialogo>
      )}
    </>
  );
}
