"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Apariencia } from "@/base/diseno/apariencia.tsx";
import { Cohete } from "@/base/diseno/cohete.tsx";
import { Boton, Campo } from "@/base/diseno/piezas.tsx";
import { useTexto } from "@/base/idioma.tsx";

export function Ingresar() {
  const { t } = useTexto();
  const router = useRouter();
  const [mail, setMail] = useState("");
  const [paso, setPaso] = useState<"mail" | "codigo">("mail");
  return (
    <div className="ingreso c-noche osc">
      <span className="estrellas" aria-hidden="true" />
      <Cohete />
      <main>
        <div className="ingreso-arriba"><img src="/marca/shiuf-blanco.svg" alt="SHIUF" width={118} height={38} /><Apariencia /></div>
        <h1>{t("Cerraste el local.")} <span className="cristal">{t("Los pedidos siguen entrando.")}</span></h1>
        <form
          className="vidrio"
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
      </main>
    </div>
  );
}
