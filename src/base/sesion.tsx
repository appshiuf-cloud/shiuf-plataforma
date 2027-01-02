"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { crearAlmacen } from "./almacen.ts";
import { EMPRESAS, PERSONAS } from "./ejemplo.ts";
import type { Empresa, Persona, Rol } from "./tipos.ts";

type Sesion = {
  empresa: Empresa;
  empresas: Empresa[];
  personas: Persona[];
  cambiarEmpresa: (id: string) => void;
  /** Alguien de afuera probando un solo producto: ve su empresa y nada de lo interno. */
  prueba: boolean;
  probar: (empresaId: string, nombre: string) => void;
  crearEmpresa: (nueva: Empresa) => void;
  ajustar: (cambios: Partial<Empresa>) => void;
  cambiarRol: (personaId: string, rol: Rol) => void;
  invitar: (persona: Persona) => void;
};

const Contexto = createContext<Sesion | null>(null);

const almacen = {
  empresas: crearAlmacen("empresas", EMPRESAS),
  personas: crearAlmacen("personas", PERSONAS),
  actual: crearAlmacen("empresa-actual", EMPRESAS[0].id),
  prueba: crearAlmacen("prueba", false),
};

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [empresas, setEmpresas] = almacen.empresas.useValor();
  const [personas, setPersonas] = almacen.personas.useValor();
  const [actual, setActual] = almacen.actual.useValor();
  const [prueba, setPrueba] = almacen.prueba.useValor();

  const valor = useMemo<Sesion>(() => {
    const empresa = empresas.find((e) => e.id === actual) ?? empresas[0];
    return {
      empresa,
      empresas,
      personas: personas.filter((p) => p.empresaId === empresa.id),
      cambiarEmpresa: setActual,
      prueba,
      probar: (id, nombre) => {
        if (nombre) setEmpresas((lista) => lista.map((e) => (e.id === id ? { ...e, nombre } : e)));
        setActual(id);
        setPrueba(true);
      },
      crearEmpresa: (nueva) => setEmpresas((lista) => [...lista, nueva]),
      ajustar: (cambios) =>
        setEmpresas((lista) => lista.map((e) => (e.id === empresa.id ? { ...e, ...cambios } : e))),
      cambiarRol: (id, rol) => setPersonas((lista) => lista.map((p) => (p.id === id ? { ...p, rol } : p))),
      invitar: (persona) => setPersonas((lista) => [...lista, persona]),
    };
  }, [empresas, personas, actual, prueba, setEmpresas, setPersonas, setActual, setPrueba]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useSesion(): Sesion {
  const sesion = useContext(Contexto);
  if (!sesion) throw new Error("useSesion se usa dentro de ProveedorSesion");
  return sesion;
}
