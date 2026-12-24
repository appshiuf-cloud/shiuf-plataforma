import type { ModuloId } from "./tipos.ts";
import type { Color, NombreIcono } from "./diseno/icono.tsx";

/** Lo que cada módulo le cuenta a la base para aparecer en el menú. */
export type Modulo = {
  id: ModuloId;
  nombre: string;
  resumen: string;
  /** Color de sus íconos, según el servicio. */
  color: Color;
  menu: { texto: string; ruta: string; icono: NombreIcono }[];
};
