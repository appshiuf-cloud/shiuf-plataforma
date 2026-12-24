"use client";

import { useTexto } from "../idioma.tsx";
import { soloNumero } from "../formato.ts";
import { Campo } from "./piezas.tsx";

/** Campo de plata o cantidad: se escribe libre y se lee con punto de mil. */
export function CampoNumero({ etiqueta, ayuda, signo, valor, alCambiar, requerido }: { etiqueta: string; ayuda?: string; signo?: string; valor: number; alCambiar: (n: number) => void; requerido?: boolean }) {
  const { numero } = useTexto();
  return (
    <Campo etiqueta={etiqueta} ayuda={ayuda}>
      <span className="con-signo">
        {signo && <i>{signo}</i>}
        <input inputMode="numeric" required={requerido} value={valor ? numero(valor) : ""} placeholder="0" onChange={(e) => alCambiar(soloNumero(e.target.value))} />
      </span>
    </Campo>
  );
}
