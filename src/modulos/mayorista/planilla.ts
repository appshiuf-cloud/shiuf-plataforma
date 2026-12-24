import { soloNumero } from "../../base/formato.ts";
import type { Producto } from "./tipos.ts";

export type Destino = "nombre" | "sku" | "codigo" | "marca" | "rubro" | "presentacion" | "precio" | "precioPublico" | "costo" | "stock";

export const DESTINOS: { id: Destino; nombre: string; pistas: RegExp }[] = [
  { id: "codigo", nombre: "Código de barras", pistas: /barra|ean|gtin|upc/i },
  { id: "sku", nombre: "SKU", pistas: /sku|^c[oó]d|art[ií]culo|referencia/i },
  { id: "precioPublico", nombre: "Precio al público", pistas: /p[uú]blico|tienda|retail|pvp|minorista/i },
  { id: "costo", nombre: "Costo", pistas: /costo|cost/i },
  { id: "precio", nombre: "Precio mayorista", pistas: /precio|mayorista|price|lista/i },
  { id: "stock", nombre: "Stock", pistas: /stock|exist|cantidad|qty|dispon/i },
  { id: "marca", nombre: "Marca", pistas: /marca|brand/i },
  { id: "rubro", nombre: "Rubro", pistas: /rubro|categor|familia/i },
  { id: "presentacion", nombre: "Presentación", pistas: /present|envase|unidad|pack|bulto/i },
  { id: "nombre", nombre: "Producto", pistas: /producto|nombre|descrip|detalle|name/i },
];

/** Lee lo pegado desde Excel (tabulaciones) o un CSV con coma o punto y coma, respetando comillas. */
export function leerPlanilla(texto: string): string[][] {
  const limpio = texto.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const primera = limpio.slice(0, limpio.indexOf("\n") + 1 || undefined);
  const separador = ["\t", ";", ","].map((s) => [s, primera.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const filas: string[][] = [[""]];
  let entreComillas = false;
  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];
    const fila = filas[filas.length - 1];
    if (c === '"') {
      if (entreComillas && limpio[i + 1] === '"') { fila[fila.length - 1] += '"'; i++; } else entreComillas = !entreComillas;
    } else if (c === separador && !entreComillas) fila.push("");
    else if (c === "\n" && !entreComillas) filas.push([""]);
    else fila[fila.length - 1] += c;
  }
  return filas.map((f) => f.map((c) => c.trim())).filter((f) => f.some(Boolean));
}

/** Adivina qué es cada columna por su título. Cada destino se usa una sola vez. */
export function reconocer(titulos: string[]): (Destino | "")[] {
  const usados = new Set<Destino>();
  return titulos.map((titulo) => {
    const d = DESTINOS.find((x) => !usados.has(x.id) && x.pistas.test(titulo));
    if (d) usados.add(d.id);
    return d?.id ?? "";
  });
}

/** "1.234,50" y "1,234.50" son 1235: el último signo seguido de una o dos cifras es el decimal. */
export function leerMonto(texto: string): number {
  const decimal = /[.,](\d{1,2})$/.exec(texto.trim());
  const entero = soloNumero(decimal ? texto.trim().slice(0, decimal.index) : texto);
  return Math.round(entero + (decimal ? Number(`0.${decimal[1]}`) : 0));
}

const DE_PLATA: Destino[] = ["precio", "precioPublico", "costo"];

export type Fila = { numero: number; tipo: "nuevo" | "cambia" | "igual" | "error"; nombre: string; motivo?: string; id?: string; datos: Partial<Producto>; cambios: Destino[] };

/** Compara la planilla con la lista. Reconoce el producto por código de barras, después SKU y después nombre. No guarda nada. */
export function comparar(filas: string[][], columnas: (Destino | "")[], actuales: Producto[]): Fila[] {
  return filas.map((celdas, i) => {
    const datos: Partial<Producto> = {};
    columnas.forEach((destino, c) => {
      const valor = celdas[c] ?? "";
      if (!destino || valor === "") return;
      if (DE_PLATA.includes(destino) || destino === "stock") Object.assign(datos, { [destino]: leerMonto(valor) });
      else Object.assign(datos, { [destino]: valor });
    });
    const igualA = (campo: "codigo" | "sku" | "nombre") => (datos[campo] ? actuales.find((p) => p[campo].toLowerCase() === datos[campo]!.toLowerCase()) : undefined);
    const existente = igualA("codigo") ?? igualA("sku") ?? igualA("nombre");
    const base = { numero: i + 2, datos, id: existente?.id, nombre: datos.nombre ?? existente?.nombre ?? "" };
    if (!existente && !datos.nombre) return { ...base, tipo: "error", motivo: "Le falta el nombre", cambios: [] };
    if (!existente && !datos.precio) return { ...base, tipo: "error", motivo: "Le falta el precio", cambios: [] };
    if (!existente) return { ...base, tipo: "nuevo", cambios: [] };
    const cambios = (Object.keys(datos) as Destino[]).filter((d) => datos[d] !== existente[d]);
    return { ...base, tipo: cambios.length ? "cambia" : "igual", cambios };
  });
}
