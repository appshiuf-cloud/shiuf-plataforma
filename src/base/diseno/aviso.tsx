"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { useTexto } from "../idioma.tsx";
import { Icono } from "./icono.tsx";

type Aviso = { id: number; texto: string; deshacer?: () => void };
const Contexto = createContext<(texto: string, deshacer?: () => void) => void>(() => {});

/** Confirma lo que pasó y, si se puede, ofrece deshacerlo. */
export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso>();
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { t } = useTexto();
  const avisar = useCallback((texto: string, deshacer?: () => void) => {
    clearTimeout(reloj.current);
    setAviso({ id: Date.now(), texto, deshacer });
    reloj.current = setTimeout(() => setAviso(undefined), deshacer ? 8000 : 4000);
  }, []);
  return (
    <Contexto value={avisar}>
      {children}
      <div className="avisos" role="status">
        {aviso && (
          <div key={aviso.id} className="aviso-flotante">
            <Icono nombre="listo" tamano={18} />
            <span>{aviso.texto}</span>
            {aviso.deshacer && <button type="button" onClick={() => { aviso.deshacer?.(); setAviso(undefined); }}>{t("Deshacer")}</button>}
          </div>
        )}
      </div>
    </Contexto>
  );
}

export const useAviso = () => useContext(Contexto);
