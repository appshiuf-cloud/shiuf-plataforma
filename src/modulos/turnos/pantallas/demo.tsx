"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { volverAEmpezar } from "@/base/almacen.ts";
import { Apariencia } from "@/base/diseno/apariencia.tsx";
import { Boton, Campo } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";

/** La puerta para quien viene a probarlo, desde la web o un link: pone su nombre y lo ve como si ya fuera suyo. */
export function Demo() {
  const { t } = useTexto();
  const router = useRouter();
  const { probar } = useSesion();
  const [nombre, setNombre] = useState("");
  const entrar = (ruta: string) => {
    volverAEmpezar();
    probar("carla", nombre.trim());
    router.push(ruta);
  };
  return (
    <div className="ingreso demo">
      <main>
        <div className="ingreso-arriba vidrio"><i className="logo" role="img" aria-label="SHIUF" /><Apariencia /></div>
        <h1>{t("Tu consulta,")}<br /><span className="cristal">{t("sin turnos por chat.")}</span></h1>
        <form className="formulario" onSubmit={(e) => { e.preventDefault(); entrar("/inicio"); }}>
          <p className="reserva-bajada">{t("Una muestra para puericultoras. Poné tu nombre y recorrela como si ya fuera tuya.")}</p>
          <Campo etiqueta={t("Tu nombre")} ayuda={t("Opcional. Queda solo en este navegador.")}><input autoComplete="name" maxLength={40} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Carla Méndez" /></Campo>
          <div className="acciones">
            <Boton tipo="principal" type="submit">{t("Ver mi panel")}</Boton>
            <Boton icono="pantalla" onClick={() => entrar("/reservar")}>{t("Sacar un turno como mamá")}</Boton>
          </div>
          <ol className="para-probar">
            <li>{t("Sacá un turno desde tu página, con firma y todo.")}</li>
            <li>{t("Confirmalo en el panel y mirá la ficha que se armó sola.")}</li>
            <li>{t("Cerrá la consulta de hoy y mandá el resumen por WhatsApp.")}</li>
            <li>{t("En Cómo atiendo, cambiá precios y horarios.")}</li>
          </ol>
        </form>
        <div className="ingreso-objetos" aria-hidden="true">
          <img className="estrella-vidrio" src="/vidrio/estrella.webp" alt="" width={120} height={120} />
          <img className="o-grande" src="/vidrio/calendario.webp" alt="" width={360} height={400} />
        </div>
      </main>
    </div>
  );
}
