import { crearAlmacen } from "./almacen.ts";

export type Idioma = "es" | "en";
export type Tema = "auto" | "claro" | "oscuro";

export const preferencias = crearAlmacen<{ idioma: Idioma; tema: Tema }>("preferencias", { idioma: "es", tema: "auto" });
