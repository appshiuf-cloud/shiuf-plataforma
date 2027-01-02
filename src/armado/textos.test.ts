import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { COMBINACIONES, GRUPOS } from "../base/variantes.ts";
import { ROLES } from "../base/permisos.ts";
import { ALERTAS_SEMANA, PUBLICACIONES } from "../modulos/precios/ejemplo.ts";
import { precios } from "../modulos/precios/modulo.ts";
import { MOVIMIENTOS, PEDIDOS, VENTAS_SEMANA } from "../modulos/mayorista/ejemplo.ts";
import { ESTADOS } from "../modulos/mayorista/logica.ts";
import { mayorista } from "../modulos/mayorista/modulo.ts";
import { DESTINOS } from "../modulos/mayorista/planilla.ts";
import { CONEXIONES } from "../modulos/plataforma/conexiones.ts";
import { FICHAS, OFICIOS } from "../modulos/turnos/ejemplo.ts";
import { LUGARES, SEMANA } from "../modulos/turnos/logica.ts";
import { turnos } from "../modulos/turnos/modulo.ts";
import { INGLES } from "./ingles.ts";

const raiz = `${import.meta.dirname}/..`;
const archivos = readdirSync(raiz, { recursive: true, encoding: "utf8" }).filter((a) => /\.tsx?$/.test(a) && !a.endsWith(".test.ts") && !a.endsWith("ingles.ts"));

/** Los textos que se escriben directo en t("…"), cuantos(n, "…", "…") y los que guarda el historial. */
const enPantallas = archivos.flatMap((archivo) => {
  const codigo = readFileSync(`${raiz}/${archivo}`, "utf8");
  return [
    ...[...codigo.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]),
    ...[...codigo.matchAll(/\bcuantos\((?:[^"]*?), "([^"]*)", "([^"]*)"\)/g)].flatMap((m) => [m[1], m[2]]),
  ];
});
const sinNumero = (x: string) => x.replace(/\d+/, "{n}");
const enDatos = [
  ...[mayorista, precios, turnos].flatMap((m) => [m.resumen, ...m.menu.map((i) => i.texto)]),
  ...["Inicio", "Conexiones", "Equipo", "Ajustes", "Empresas", "Claro", "Oscuro", "Como el equipo"],
  ...Object.values(ROLES).flatMap((r) => [r.nombre, r.detalle]),
  ...Object.values(ESTADOS).flatMap((e) => [e.nombre, ...(e.accion ? [e.accion] : [])]),
  ...DESTINOS.map((d) => d.nombre),
  ...["Nuevos", "Cambian", "Sin cambios", "Con problemas", "Le falta el nombre", "Le falta el precio", "Foto", "Precio", "Código de barras", "Peso y medidas"],
  ...["Lista mayorista", "Lo ven tus clientes con acceso.", "Tienda online", "Lo ve cualquiera, con el precio al público.", "Mercado Libre", "Se publica con el precio al público."],
  ...CONEXIONES.flatMap((c) => [c.grupo, c.para, ...c.envia, ...c.recibe, ...(c.nota ? [c.nota] : [])]),
  ...["Reparto propio", "Retiro en depósito", "Retiro en local", "Transporte a cargo del cliente", "Transferencia", "Efectivo", "Cheque"],
  ...[...PEDIDOS, ...MOVIMIENTOS].map((x) => x.cuando.split(", ")[0]), "Recién",
  ...MOVIMIENTOS.map((m) => sinNumero(m.motivo)), ...PEDIDOS.flatMap((p) => p.historial.map((h) => h.texto)),
  ...["Cambio a mano", "Carga inicial", "Importación", "Cancelado {n}", "Pedido {n} editado", "Cambió lo pedido", "Ajuste con escáner", "Conteo con escáner", "Cargado desde el panel", "Marcado como pagado", "Marcado sin cobrar", "Factura de muestra"],
  ...Object.values(GRUPOS).flatMap((g) => [g.nombre, ...Object.values(g.opciones)]), ...COMBINACIONES.map((c) => c.nombre),
  ...OFICIOS.flatMap((o) => [o.que, ...o.motivos.map((m) => m.nombre), o.pregunta, o.ayuda, o.permiso]), ...Object.values(LUGARES).map((l) => l.nombre),
  ...SEMANA.flatMap((d) => [d.corto, d.nombre]), ...FICHAS.flatMap((x) => [x.firmo.split(", ")[0], ...(x.medida ? [x.medida.nombre] : []), ...(x.bebe?.nombre === "Bebé en camino" ? [x.bebe.nombre] : [])]).filter(Boolean),
  ...VENTAS_SEMANA.map((d) => d.dia), ...ALERTAS_SEMANA.map((d) => d.dia), ...PUBLICACIONES.flatMap((p) => [p.cuotas, p.desde]),
];
const todos = [...new Set([...enPantallas, ...enDatos])];

test("todo texto en español tiene su versión en inglés", () => {
  const faltan = todos.filter((x) => !(x in INGLES));
  assert.deepEqual(faltan, []);
});

test("no quedan traducciones de textos que ya no existen", () => {
  assert.deepEqual(Object.keys(INGLES).filter((x) => !todos.includes(x)), []);
});

test("cada traducción usa los mismos datos que el español", () => {
  const datos = (x: string) => [...x.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();
  for (const [es, en] of Object.entries(INGLES)) assert.deepEqual(datos(en), datos(es), es);
});
