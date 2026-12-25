"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Signo, Icono, type Color, type NombreIcono } from "@/base/diseno/icono.tsx";
import { coincide } from "@/base/formato.ts";
import { useTexto } from "@/base/idioma.tsx";
import { useSesion } from "@/base/sesion.tsx";
import { useMayorista } from "@/modulos/mayorista/estado.tsx";
import { usePrecios } from "@/modulos/precios/estado.tsx";
import { useTurnos } from "@/modulos/turnos/estado.tsx";
import { modulosDe } from "./modulos.ts";

type Resultado = { ruta: string; texto: string; detalle: string; icono: NombreIcono; color: Color };

/** Busca pantallas, productos, clientes, pedidos y vendedores. Se abre con Ctrl K o Cmd K. */
export function Busqueda({ alCerrar }: { alCerrar: () => void }) {
  const { t } = useTexto();
  const router = useRouter();
  const { empresa } = useSesion();
  const { productos, clientes, pedidos } = useMayorista();
  const { vendedores } = usePrecios();
  const { fichas } = useTurnos();
  const [texto, setTexto] = useState("");
  const [marcado, setMarcado] = useState(0);
  const dialogo = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialogo.current?.showModal(); }, []);

  const vende = empresa.modulos.includes("mayorista");
  const vigila = empresa.modulos.includes("precios");
  const pantallas: Resultado[] = [
    ...(vende ? [
      { ruta: "/mayorista/productos/nuevo", texto: t("Cargar un producto"), detalle: t("Crear"), icono: "mas" as const, color: "azul" as const },
      { ruta: "/mayorista/pedidos/nuevo", texto: t("Cargar un pedido"), detalle: t("Crear"), icono: "mas" as const, color: "azul" as const },
      { ruta: "/mayorista/importar", texto: t("Importar desde Excel"), detalle: "SHIUF Mayorista", icono: "excel" as const, color: "violeta" as const },
    ] : []),
    ...modulosDe(empresa).flatMap((m) => m.menu.map((i) => ({ ruta: i.ruta, texto: t(i.texto), detalle: m.nombre, icono: i.icono, color: m.color }))),
    { ruta: "/conexiones", texto: t("Conexiones"), detalle: t("Tu cuenta"), icono: "conexiones", color: "agua" },
    { ruta: "/ajustes", texto: t("Ajustes"), detalle: t("Tu cuenta"), icono: "ajustes", color: "agua" },
  ];
  const datos: Resultado[] = !texto.trim() ? [] : [
    ...(vende ? productos : []).filter((p) => coincide(`${p.nombre} ${p.sku} ${p.codigo} ${p.marca}`, texto)).map((p) => ({ ruta: `/mayorista/productos/${p.id}`, texto: p.nombre, detalle: `${p.presentacion}, ${p.sku}`, icono: "productos" as const, color: "violeta" as const })),
    ...(vende ? clientes : []).filter((c) => coincide(`${c.nombre} ${c.contacto}`, texto)).map((c) => ({ ruta: `/mayorista/clientes/${c.id}`, texto: c.nombre, detalle: c.localidad, icono: "clientes" as const, color: "violeta" as const })),
    ...(vende ? pedidos : []).filter((p) => p.codigo.startsWith(texto.trim())).map((p) => ({ ruta: `/mayorista/pedidos/${p.codigo}`, texto: t("Pedido {n}", { n: p.codigo }), detalle: clientes.find((c) => c.id === p.clienteId)?.nombre ?? "", icono: "pedidos" as const, color: "violeta" as const })),
    ...(empresa.modulos.includes("turnos") ? fichas : []).filter((f) => coincide(`${f.nombre} ${f.detalle}`, texto)).map((f) => ({ ruta: `/turnos/fichas/${f.id}`, texto: f.nombre, detalle: f.detalle, icono: "nota" as const, color: "agua" as const })),
    ...(vigila ? vendedores : []).filter((v) => coincide(v.nombre, texto)).map((v) => ({ ruta: `/precios/vendedores/${v.id}`, texto: v.nombre, detalle: t("Vendedor"), icono: "vendedores" as const, color: "celeste" as const })),
  ];
  const resultados = [...datos, ...pantallas.filter((p) => coincide(p.texto, texto))].slice(0, 9);
  const elegido = Math.min(marcado, resultados.length - 1);
  const ir = (r?: Resultado) => { if (r) { alCerrar(); router.push(r.ruta); } };

  return (
    <dialog ref={dialogo} className="dialogo busqueda" aria-label={t("Buscar en todo el panel")} onCancel={(e) => { e.preventDefault(); alCerrar(); }} onClick={(e) => { if (e.target === dialogo.current) alCerrar(); }}>
      <label className="busqueda-campo">
        <Icono nombre="buscar" />
        <input
          autoFocus
          value={texto}
          placeholder={t("Buscar producto, cliente, pedido o pantalla")}
          aria-label={t("Buscar en todo el panel")}
          onChange={(e) => { setTexto(e.target.value); setMarcado(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setMarcado((elegido + (e.key === "ArrowDown" ? 1 : -1) + resultados.length) % Math.max(1, resultados.length));
            }
            if (e.key === "Enter") { e.preventDefault(); ir(resultados[elegido]); }
          }}
        />
      </label>
      <ul>
        {resultados.map((r, i) => (
          <li key={r.ruta}>
            <button type="button" data-elegido={i === elegido || undefined} onMouseMove={() => setMarcado(i)} onClick={() => ir(r)}>
              <Signo nombre={r.icono} color={r.color} /><b>{r.texto}</b><small>{r.detalle}</small>
            </button>
          </li>
        ))}
        {resultados.length === 0 && <li className="suave sin-nada">{t("No encontramos nada con esas palabras.")}</li>}
      </ul>
    </dialog>
  );
}
