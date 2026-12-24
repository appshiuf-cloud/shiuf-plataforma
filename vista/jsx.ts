// Dentro del archivo suelto no hay /productos/*.webp: las fotos viajan en window.FOTOS y se cambian al dibujar cada <img>.
// @ts-expect-error React no publica tipos para la ruta directa.
import * as runtime from "../node_modules/react/jsx-runtime.js";

const fotos = (window as unknown as { FOTOS: Record<string, string> }).FOTOS;
type Crear = (tipo: unknown, props: Record<string, unknown>, clave?: unknown) => unknown;
const conFotos = (crear: Crear): Crear => (tipo, props, clave) =>
  crear(tipo, tipo === "img" && fotos[props.src as string] ? { ...props, src: fotos[props.src as string] } : props, clave);

export const { Fragment } = runtime;
export const jsx = conFotos(runtime.jsx as Crear);
export const jsxs = conFotos(runtime.jsxs as Crear);
