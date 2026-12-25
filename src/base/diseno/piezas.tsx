"use client";

import { useEffect, useId, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { useTexto } from "../idioma.tsx";
import { Enlace } from "./enlace.tsx";
import { Icono, type NombreIcono } from "./icono.tsx";

const OBJETOS = { caja: "/vidrio/caja.webp", calendario: "/vidrio/calendario.webp", etiqueta: "/vidrio/etiqueta.webp", globo: "/vidrio/globo.webp", lupa: "/vidrio/lupa.webp" } as const;

export type Tono = "neutro" | "espera" | "curso" | "bien" | "mal";

/** principal: uno por pantalla. suave: el resto. */
export function Boton({
  tipo = "suave",
  icono,
  children,
  className = "",
  ...props
}: { tipo?: "principal" | "suave" | "peligro"; icono?: NombreIcono } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...props} className={`boton ${tipo} ${className}`}>
      {tipo === "principal" ? <Estrella /> : icono && <Icono nombre={icono} tamano={18} />}
      {children}
    </button>
  );
}

export function BotonEnlace({
  href,
  tipo = "suave",
  icono,
  children,
}: {
  href: string;
  tipo?: "principal" | "suave" | "peligro";
  icono?: NombreIcono;
  children: ReactNode;
}) {
  return (
    <Enlace href={href} className={`boton ${tipo}`}>
      {tipo === "principal" ? <Estrella /> : icono && <Icono nombre={icono} tamano={18} />}
      {children}
    </Enlace>
  );
}

function Estrella() {
  return <i className="estrella" aria-hidden="true" />;
}

/** clave: la frase de cristal, una sola por pantalla. */
export function Encabezado({
  titulo,
  clave,
  bajada,
  volver,
  children,
}: {
  titulo: string;
  clave?: string;
  bajada?: ReactNode;
  volver?: { ruta: string; texto: string };
  children?: ReactNode;
}) {
  return (
    <header className="encabezado">
      <div>
        {volver && (
          <Enlace href={volver.ruta} className="volver">
            <Icono nombre="volver" tamano={18} />
            {volver.texto}
          </Enlace>
        )}
        <h1>{titulo}{clave && <> <span className="cristal">{clave}</span></>}</h1>
        {bajada && <p>{bajada}</p>}
      </div>
      {children && <div className="acciones">{children}</div>}
    </header>
  );
}

export function Ficha({ titulo, accion, children, className = "" }: { titulo?: string; accion?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`ficha ${className}`}>
      {(titulo || accion) && (
        <div className="ficha-titulo">
          {titulo && <h2>{titulo}</h2>}
          {accion}
        </div>
      )}
      {children}
    </section>
  );
}

export function Estado({ tono, flecha, children }: { tono: Tono; flecha?: "sube" | "baja"; children: ReactNode }) {
  return <span className={`estado ${tono}`} data-flecha={flecha}>{children}</span>;
}

export function Filtros<T extends string>({
  nombre,
  opciones,
  valor,
  alCambiar,
}: {
  nombre: string;
  opciones: { id: T; texto: string; cantidad?: number }[];
  valor: T;
  alCambiar: (id: T) => void;
}) {
  return (
    <div className="filtros" role="group" aria-label={nombre}>
      {opciones.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === valor} onClick={() => alCambiar(o.id)}>
          {o.texto}
          {o.cantidad !== undefined && <span>{o.cantidad}</span>}
        </button>
      ))}
    </div>
  );
}

export function Buscador({ valor, alCambiar, texto }: { valor: string; alCambiar: (v: string) => void; texto: string }) {
  return (
    <label className="buscador">
      <Icono nombre="buscar" />
      <input type="search" value={valor} onChange={(e) => alCambiar(e.target.value)} placeholder={texto} aria-label={texto} />
    </label>
  );
}

export function Campo({ etiqueta, ayuda, children }: { etiqueta: string; ayuda?: string; children: ReactNode }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      {children}
      {ayuda && <small>{ayuda}</small>}
    </label>
  );
}

export function Llave({ etiqueta, detalle, prendida, alCambiar }: { etiqueta: string; detalle?: string; prendida: boolean; alCambiar: (v: boolean) => void }) {
  return (
    <label className="llave">
      <span>
        <b>{etiqueta}</b>
        {detalle && <small>{detalle}</small>}
      </span>
      <input type="checkbox" role="switch" checked={prendida} onChange={(e) => alCambiar(e.target.checked)} />
    </label>
  );
}

export type Columna<F> = {
  titulo: string;
  /** Reemplaza al título en el encabezado, por ejemplo con una casilla. */
  cabeza?: ReactNode;
  celda: (fila: F) => ReactNode;
  /** En celu, la tabla pasa a renglones: "titulo" encabeza y "oculta" no se muestra. */
  movil?: "titulo" | "oculta";
  numero?: boolean;
};

export function Tabla<F>({ columnas, filas, clave, nombre, elegidas }: { columnas: Columna<F>[]; filas: F[]; clave: (fila: F) => string; nombre: string; elegidas?: string[] }) {
  return (
    <table className="tabla" aria-label={nombre}>
      <thead>
        <tr>
          {columnas.map((c) => (
            <th key={c.titulo} scope="col" className={c.numero ? "num" : undefined}>{c.cabeza ?? c.titulo}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map((fila) => (
          <tr key={clave(fila)} data-elegida={elegidas?.includes(clave(fila)) || undefined}>
            {columnas.map((c) => (
              <td key={c.titulo} data-titulo={c.titulo} className={[c.numero && "num", c.movil && `m-${c.movil}`].filter(Boolean).join(" ") || undefined}>
                {c.celda(fila)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Los objetos de vidrio de la marca (public/vidrio). */
export type Objeto = "caja" | "calendario" | "etiqueta" | "globo" | "lupa";

export function Vacio({ titulo, children, accion, objeto }: { titulo: string; children: ReactNode; accion?: ReactNode; objeto?: Objeto }) {
  return (
    <div className="vacio">
      {objeto && <img src={OBJETOS[objeto]} alt="" width={120} height={120} />}
      <h2>{titulo}</h2>
      <p>{children}</p>
      {accion}
    </div>
  );
}

export function Dialogo({ titulo, alCerrar, ancho, children }: { titulo: string; alCerrar: () => void; ancho?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = useTexto();
  useEffect(() => {
    const dialogo = ref.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, []);
  return (
    <dialog ref={ref} className={`dialogo ${ancho ? "ancho" : ""}`} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); alCerrar(); }} onClick={(e) => { if (e.target === ref.current) alCerrar(); }}>
      <div>
        <div className="ficha-titulo">
          <h2 id={id}>{titulo}</h2>
          <button type="button" className="redondo" onClick={alCerrar} aria-label={t("Cerrar")}><Icono nombre="cerrar" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Inicial({ nombre, color }: { nombre: string; color?: string }) {
  const palabra = nombre.trim().split(/\s+/).at(-1) ?? "";
  return (
    <span className="inicial" style={color ? ({ "--marca": color } as CSSProperties) : undefined} aria-hidden="true">
      {palabra.charAt(0).toUpperCase()}
    </span>
  );
}

export type Pestania = { id: string; texto: string };

export function Pestanias({ nombre, lista, valor, alCambiar }: { nombre: string; lista: Pestania[]; valor: string; alCambiar: (id: string) => void }) {
  return (
    <div className="pestanias" role="tablist" aria-label={nombre}>
      {lista.map((p) => (
        <button key={p.id} type="button" role="tab" aria-selected={p.id === valor} onClick={() => alCambiar(p.id)}>{p.texto}</button>
      ))}
    </div>
  );
}
