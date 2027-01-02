"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useTexto } from "@/base/idioma.tsx";

const ANCHO = 560;
const ALTO = 150;

/** Firma con el dedo o el mouse. Guarda el trazo como camino, no como imagen: pesa poco y se ve bien en cualquier tamaño. */
export function Firma({ valor, alCambiar }: { valor: string; alCambiar: (camino: string) => void }) {
  const { t } = useTexto();
  const hoja = useRef<SVGSVGElement>(null);
  const trazo = useRef("");
  const [vivo, setVivo] = useState("");
  const punto = (e: PointerEvent) => {
    const caja = hoja.current!.getBoundingClientRect();
    return `${Math.round(((e.clientX - caja.left) / caja.width) * ANCHO)} ${Math.round(((e.clientY - caja.top) / caja.height) * ALTO)}`;
  };
  const terminar = () => {
    if (!trazo.current) return;
    if (trazo.current.includes("L")) alCambiar(valor + trazo.current);
    trazo.current = "";
    setVivo("");
  };
  return (
    <div className="hoja-firma">
      <svg ref={hoja} viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={t("Tu firma")}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); trazo.current = `M${punto(e)}`; setVivo(trazo.current); }}
        onPointerMove={(e) => { if (!trazo.current) return; trazo.current += `L${punto(e)}`; setVivo(trazo.current); }}
        onPointerUp={terminar} onPointerCancel={terminar}>
        <line x1="24" x2={ANCHO - 24} y1="122" y2="122" />
        <path d={valor + vivo} />
      </svg>
      {!valor && !vivo && <span>{t("Firmá acá con el dedo")}</span>}
      {valor && <button type="button" className="subrayado" onClick={() => alCambiar("")}>{t("Borrar y firmar de nuevo")}</button>}
    </div>
  );
}

export function VerFirma({ camino }: { camino: string }) {
  const { t } = useTexto();
  return <svg className="ver-firma" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={t("Firma guardada")}><path d={camino} /></svg>;
}
