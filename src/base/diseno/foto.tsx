"use client";

import { useState, type ReactNode } from "react";

/** Foto con respaldo: si falta o no carga, muestra el dibujo. */
export function Foto({ src, respaldo, className = "" }: { src?: string; respaldo: ReactNode; className?: string }) {
  const [rota, setRota] = useState<string>();
  return (
    <span className={`foto ${className}`}>
      {src && src !== rota ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setRota(src)} /> : respaldo}
    </span>
  );
}
