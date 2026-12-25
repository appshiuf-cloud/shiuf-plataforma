"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Apariencia } from "@/base/diseno/apariencia.tsx";
import { Boton, Campo } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";

const OBJETOS = { caja: "/vidrio/caja.webp", globo: "/vidrio/globo.webp", calendario: "/vidrio/calendario.webp", etiqueta: "/vidrio/etiqueta.webp" };

export function Ingresar() {
  const { t } = useTexto();
  const router = useRouter();
  const [mail, setMail] = useState("");
  const [paso, setPaso] = useState<"mail" | "codigo">("mail");
  return (
    <div className="ingreso">
      <main>
        <div className="ingreso-arriba vidrio"><i className="logo" role="img" aria-label="SHIUF" /><Apariencia /></div>
        <h1>{t("Cerraste el local.")}<br /><span className="cristal">{t("Los pedidos siguen entrando.")}</span></h1>
        <form
          className="formulario"
          onSubmit={(e) => {
            e.preventDefault();
            if (paso === "mail") setPaso("codigo");
            else router.push("/inicio");
          }}
        >
          {paso === "mail" ? (
            <Campo etiqueta={t("Tu mail")} ayuda={t("Sin contraseña: entrás con un código que llega a tu mail.")}>
              <input type="email" required autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder={t("nombre@tuempresa.com")} />
            </Campo>
          ) : (
            <Campo etiqueta={t("Código")} ayuda={t("Es una muestra: no mandamos ningún mail. Escribí seis números cualquiera.")}>
              <input key="codigo" autoFocus required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" placeholder="000000" />
            </Campo>
          )}
          <Boton tipo="principal" type="submit">{paso === "mail" ? t("Pedir mi código") : t("Entrar a mi panel")}</Boton>
        </form>
        <div className="ingreso-objetos" aria-hidden="true">
          <img className="cohete" src="/vidrio/cohete.webp" alt="" width={300} height={539} />
          <img className="estrella-vidrio" src="/vidrio/estrella.webp" alt="" width={120} height={120} />
          {(["caja", "globo", "calendario", "etiqueta"] as const).map((n) => <img key={n} className={`o-${n}`} src={OBJETOS[n]} alt="" width={120} height={120} />)}
        </div>
      </main>
    </div>
  );
}
