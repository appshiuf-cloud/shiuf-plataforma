"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono, type NombreIcono } from "@/base/diseno/icono.tsx";
import { BotonEnlace, Inicial, Vacio } from "@/base/diseno/piezas.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { MODULOS, modulosDe } from "./modulos.ts";

type Item = { texto: string; ruta: string; icono: NombreIcono };

const CUENTA: Item[] = [
  { texto: "Equipo", ruta: "/equipo", icono: "equipo" },
  { texto: "Ajustes", ruta: "/ajustes", icono: "ajustes" },
];

export function Marco({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const { empresa, empresas, cambiarEmpresa } = useSesion();
  const [menu, setMenu] = useState(false);
  const activos = modulosDe(empresa);
  const todas = ["/inicio", "/empresas", ...CUENTA.map((i) => i.ruta), ...MODULOS.flatMap((m) => m.menu.map((i) => i.ruta))];
  // Gana la ruta más larga: en /precios/alertas se marca Alertas y no Resumen.
  const actual = todas.filter((r) => ruta === r || ruta.startsWith(`${r}/`)).sort((a, b) => b.length - a.length)[0];
  const apagado = MODULOS.find((m) => ruta.startsWith(`/${m.id}`) && !empresa.modulos.includes(m.id));

  const enlace = ({ texto, ruta: destino, icono }: Item) => (
    <li key={destino}>
      <Enlace href={destino} aria-current={destino === actual ? "page" : undefined} onClick={() => setMenu(false)}>
        <Icono nombre={icono} />{texto}
      </Enlace>
    </li>
  );
  const rapidos = [{ texto: "Inicio", ruta: "/inicio", icono: "inicio" } as Item, ...activos.flatMap((m) => m.menu.slice(0, activos.length > 1 ? 2 : 3).filter((i) => i.ruta !== "/precios" && i.ruta !== "/tienda"))].slice(0, 4);

  return (
    <div className="marco">
      <a href="#contenido" className="saltar">Ir al contenido</a>
      <div className={`lateral ${menu ? "abierto" : ""}`}>
        <label className="empresa-actual">
          <Inicial nombre={empresa.nombre} color={empresa.color} />
          <select aria-label="Empresa" value={empresa.id} onChange={(e) => cambiarEmpresa(e.target.value)}>
            {empresas.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
          <Icono nombre="cambiar" tamano={18} />
        </label>
        <nav aria-label="Principal">
          <ul>{enlace({ texto: "Inicio", ruta: "/inicio", icono: "inicio" })}</ul>
          {activos.map((m) => (
            <div key={m.id}>
              <h2>{m.nombre}</h2>
              <ul>{m.menu.map(enlace)}</ul>
            </div>
          ))}
          <div>
            <h2>Tu cuenta</h2>
            <ul>{CUENTA.map(enlace)}</ul>
          </div>
          <div>
            <h2>Solo SHIUF</h2>
            <ul>{enlace({ texto: "Empresas", ruta: "/empresas", icono: "empresas" })}</ul>
          </div>
        </nav>
        <div className="lateral-pie">
          <span><img src="/marca/shiuf-tinta.svg" alt="SHIUF" width={78} height={25} /><small>Datos de ejemplo</small></span>
          <Enlace href="/ingresar" aria-label="Salir" className="redondo"><Icono nombre="salir" /></Enlace>
        </div>
      </div>
      {menu && <button type="button" className="velo" aria-label="Cerrar menú" onClick={() => setMenu(false)} />}
      <main id="contenido">
        {apagado ? (
          <Vacio titulo={`${apagado.nombre} está apagado`} accion={<BotonEnlace href="/ajustes" icono="ajustes">Ir a Ajustes</BotonEnlace>}>
            {empresa.nombre} no lo usa. Se prende desde Ajustes, sin instalar nada.
          </Vacio>
        ) : children}
      </main>
      <nav className="barra-celu" aria-label="Accesos rápidos">
        {rapidos.map((i) => (
          <Enlace key={i.ruta} href={i.ruta} aria-current={i.ruta === actual ? "page" : undefined}><Icono nombre={i.icono} tamano={22} />{i.texto}</Enlace>
        ))}
        <button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icono nombre="menu" tamano={22} />Menú</button>
      </nav>
    </div>
  );
}
