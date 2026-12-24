"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { EMPRESAS, PERSONAS } from "./ejemplo.ts";
import type { Empresa, Persona, Rol } from "./tipos.ts";

type Sesion = {
  empresa: Empresa;
  empresas: Empresa[];
  personas: Persona[];
  cambiarEmpresa: (id: string) => void;
  crearEmpresa: (nueva: Empresa) => void;
  ajustar: (cambios: Partial<Empresa>) => void;
  cambiarRol: (personaId: string, rol: Rol) => void;
  invitar: (persona: Persona) => void;
};

const Contexto = createContext<Sesion | null>(null);

/** En el paso 1 todo vive en memoria: al recargar vuelve a los datos de ejemplo. */
export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [empresas, setEmpresas] = useState(EMPRESAS);
  const [personas, setPersonas] = useState(PERSONAS);
  const [actual, setActual] = useState(EMPRESAS[0].id);

  const valor = useMemo<Sesion>(() => {
    const empresa = empresas.find((e) => e.id === actual) ?? empresas[0];
    return {
      empresa,
      empresas,
      personas: personas.filter((p) => p.empresaId === empresa.id),
      cambiarEmpresa: setActual,
      crearEmpresa: (nueva) => setEmpresas((lista) => [...lista, nueva]),
      ajustar: (cambios) =>
        setEmpresas((lista) => lista.map((e) => (e.id === empresa.id ? { ...e, ...cambios } : e))),
      cambiarRol: (id, rol) => setPersonas((lista) => lista.map((p) => (p.id === id ? { ...p, rol } : p))),
      invitar: (persona) => setPersonas((lista) => [...lista, persona]),
    };
  }, [empresas, personas, actual]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useSesion(): Sesion {
  const sesion = useContext(Contexto);
  if (!sesion) throw new Error("useSesion se usa dentro de ProveedorSesion");
  return sesion;
}
