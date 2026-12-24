"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Cohete } from "@/base/diseno/cohete.tsx";
import { Boton, Campo } from "@/base/diseno/piezas.tsx";

export function Ingresar() {
  const router = useRouter();
  const [mail, setMail] = useState("");
  const [paso, setPaso] = useState<"mail" | "codigo">("mail");
  return (
    <div className="ingreso c-noche osc">
      <span className="estrellas" aria-hidden="true" />
      <Cohete />
      <main>
        <img src="/marca/shiuf-blanco.svg" alt="SHIUF" width={118} height={38} />
        <h1>Cerraste el local. <span className="cristal">Los pedidos siguen entrando.</span></h1>
        <form
          className="vidrio"
          onSubmit={(e) => {
            e.preventDefault();
            if (paso === "mail") setPaso("codigo");
            else router.push("/inicio");
          }}
        >
          {paso === "mail" ? (
            <Campo etiqueta="Tu mail" ayuda="Sin contraseña: entrás con un código que llega a tu mail.">
              <input type="email" required autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder="nombre@tuempresa.com" />
            </Campo>
          ) : (
            <Campo etiqueta="Código" ayuda="Es una muestra: no mandamos ningún mail. Escribí seis números cualquiera.">
              <input key="codigo" autoFocus required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" placeholder="000000" />
            </Campo>
          )}
          <Boton tipo="principal" type="submit">{paso === "mail" ? "Pedir mi código" : "Entrar a mi panel"}</Boton>
        </form>
      </main>
    </div>
  );
}
