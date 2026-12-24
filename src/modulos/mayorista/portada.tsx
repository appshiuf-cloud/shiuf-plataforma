import { Foto } from "@/base/diseno/foto.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import type { Producto } from "./tipos.ts";

/** La portada del producto, o un lugar vacío y discreto si todavía no tiene foto. */
export function FotoProducto({ producto, className }: { producto: Pick<Producto, "fotos">; className?: string }) {
  return <Foto src={producto.fotos[0]} className={className} respaldo={<Icono nombre="productos" tamano={22} />} />;
}
