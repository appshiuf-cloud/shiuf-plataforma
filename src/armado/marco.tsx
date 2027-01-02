"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Apariencia } from "@/base/diseno/apariencia.tsx";
import { Enlace } from "@/base/diseno/enlace.tsx";
import { Icono, type Color, type NombreIcono } from "@/base/diseno/icono.tsx";
import { BotonEnlace, Inicial, Vacio } from "@/base/diseno/piezas.tsx";
import { Probador } from "@/base/diseno/probador.tsx";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "@/modulos/mayorista/estado.tsx";
import { usePrecios } from "@/modulos/precios/estado.tsx";
import { useTurnos } from "@/modulos/turnos/estado.tsx";
import { Busqueda } from "./busqueda.tsx";
import { MODULOS, modulosDe } from "./modulos.ts";
import { Orbita } from "./orbita.tsx";
import { Paisaje } from "./paisaje.tsx";

type Item = { texto: string; ruta: string; icono: NombreIcono; color: Color };

const INICIO: Item = { texto: "Inicio", ruta: "/inicio", icono: "inicio", color: "azul" };
const CUENTA: Item[] = [
  { texto: "Conexiones", ruta: "/conexiones", icono: "conexiones", color: "agua" },
  { texto: "Equipo", ruta: "/equipo", icono: "equipo", color: "agua" },
  { texto: "Ajustes", ruta: "/ajustes", icono: "ajustes", color: "agua" },
];
const EMPRESAS: Item = { texto: "Empresas", ruta: "/empresas", icono: "empresas", color: "tinta" };

export function Marco({ children }: { children: ReactNode }) {
  const ruta = usePathname();
  const { t } = useTexto();
  const { empresa, empresas, cambiarEmpresa, prueba } = useSesion();
  const { pedidos } = useMayorista();
  const { alertas } = usePrecios();
  const { pedidos: turnosPedidos } = useTurnos();
  const [menu, setMenu] = useState(false);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    const atajo = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setBuscando(true); }
    };
    addEventListener("keydown", atajo);
    return () => removeEventListener("keydown", atajo);
  }, []);

  const activos = modulosDe(empresa);
  const items = activos.map((m) => ({ ...m, items: m.menu.map((i): Item => ({ ...i, color: m.color })) }));
  const pendientes: Record<string, number> = {
    "/mayorista/pedidos": pedidos.filter((p) => p.estado === "nuevo").length,
    "/precios/alertas": alertas.filter((a) => !a.avisada).length,
    "/turnos": turnosPedidos.length,
  };
  const todas = [INICIO, EMPRESAS, ...CUENTA].map((i) => i.ruta).concat(MODULOS.flatMap((m) => m.menu.map((i) => i.ruta)));
  // Gana la ruta más larga: en /precios/alertas se marca Alertas y no Resumen.
  const actual = ruta === "/mayorista/importar" ? "/mayorista/productos" : todas.filter((r) => ruta === r || ruta.startsWith(`${r}/`)).sort((a, b) => b.length - a.length)[0];
  const apagado = MODULOS.find((m) => ruta.startsWith(`/${m.id}`) && !empresa.modulos.includes(m.id));

  const enlace = ({ texto, ruta: destino, icono, color }: Item) => (
    <li key={destino}>
      <Enlace href={destino} aria-current={destino === actual ? "page" : undefined} onClick={() => setMenu(false)}>
        <i className={`del-servicio ${color}`} aria-hidden="true"><Icono nombre={icono} tamano={20} /></i><span>{t(texto)}</span>
        {pendientes[destino] > 0 && <span className="cuenta-nueva">{pendientes[destino]}</span>}
      </Enlace>
    </li>
  );
  const rapidos = [INICIO, ...items.flatMap((m) => m.items)].filter((i) => ["/inicio", "/mayorista/pedidos", "/mayorista/productos", "/mayorista/escanear", "/turnos", "/turnos/fichas", "/reservar"].includes(i.ruta) || (activos.length === 1 && i.ruta.startsWith("/precios/"))).slice(0, 4);

  return (
    <div className="marco">
      <Paisaje />
      <a href="#contenido" className="saltar">{t("Ir al contenido")}</a>
      <div className={`lateral ${menu ? "abierto" : ""}`}>
        <label className="empresa-actual">
          <Inicial nombre={empresa.nombre} color={empresa.color} />
          {prueba ? <b>{empresa.nombre}</b> : <select aria-label={t("Empresa")} value={empresa.id} onChange={(e) => cambiarEmpresa(e.target.value)}>
            {empresas.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>}
          {!prueba && <Icono nombre="cambiar" tamano={18} />}
        </label>
        <button type="button" className="abrir-busqueda" onClick={() => { setMenu(false); setBuscando(true); }}>
          <Icono nombre="buscar" tamano={18} />{t("Buscar")}<kbd>Ctrl K</kbd>
        </button>
        <nav aria-label={t("Principal")}>
          <Orbita actual={`${empresa.id}${actual}`}>
            <ul>{enlace(INICIO)}</ul>
            {items.map((m) => (
              <div key={m.id}>
                <h2>{m.nombre}</h2>
                <ul>{m.items.map(enlace)}</ul>
              </div>
            ))}
            <div>
              <h2>{t("Tu cuenta")}</h2>
              <ul>{CUENTA.map(enlace)}</ul>
            </div>
            {!prueba && <div>
              <h2>{t("Solo SHIUF")}</h2>
              <ul>{enlace(EMPRESAS)}</ul>
            </div>}
          </Orbita>
        </nav>
        <Apariencia />
        <div className="lateral-pie">
          <span><i className="logo" role="img" aria-label="SHIUF" /><small>{t("Datos de ejemplo")}</small></span>
          <Enlace href={prueba ? "/demo" : "/ingresar"} aria-label={t("Salir")} className="redondo"><Icono nombre="salir" /></Enlace>
        </div>
      </div>
      {menu && <button type="button" className="velo" aria-label={t("Cerrar menú")} onClick={() => setMenu(false)} />}
      <main id="contenido">
        {apagado ? (
          <Vacio titulo={t("{modulo} está apagado", { modulo: apagado.nombre })} accion={<BotonEnlace href="/ajustes" icono="ajustes">{t("Ir a Ajustes")}</BotonEnlace>}>
            {t("{empresa} no lo usa. Se prende desde Ajustes, sin instalar nada.", { empresa: empresa.nombre })}
          </Vacio>
        ) : children}
      </main>
      <nav className="barra-celu" style={{ "--lugar": menu ? rapidos.length : rapidos.findIndex((i) => i.ruta === actual), "--cuantos": rapidos.length + 1 } as CSSProperties} data-nave={menu || rapidos.some((i) => i.ruta === actual) ? "si" : "no"} aria-label={t("Accesos rápidos")}>
        {rapidos.map((i) => (
          <Enlace key={i.ruta} href={i.ruta} aria-current={i.ruta === actual ? "page" : undefined}><i><Icono nombre={i.icono} tamano={22} /></i>{t(i.texto)}</Enlace>
        ))}
        <button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)}><i><Icono nombre="menu" tamano={22} /></i>{t("Menú")}</button>
      </nav>
      {!prueba && <Probador />}
      {buscando && <Busqueda alCerrar={() => setBuscando(false)} />}
    </div>
  );
}
