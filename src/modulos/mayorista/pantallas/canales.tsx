import type { NombreIcono } from "@/base/diseno/icono.tsx";
import type { Canal } from "../tipos.ts";

/** Dónde se puede vender un producto. Para sumar uno: su id en Canal y su línea acá. */
export const CANALES: { id: Canal; nombre: string; detalle: string; icono: NombreIcono }[] = [
  { id: "mayorista", nombre: "Lista mayorista", detalle: "Lo ven tus clientes con acceso.", icono: "clientes" },
  { id: "web", nombre: "Tienda online", detalle: "Lo ve cualquiera, con el precio al público.", icono: "tienda" },
  { id: "ml", nombre: "Mercado Libre", detalle: "Se publica con el precio al público.", icono: "etiqueta" },
];
