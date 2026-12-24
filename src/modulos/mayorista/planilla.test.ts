import assert from "node:assert/strict";
import { test } from "node:test";
import { barrasDe, codigoPropio, codigoValido } from "./codigos.ts";
import { PLANILLA, PRODUCTOS } from "./ejemplo.ts";
import { comparar, leerMonto, leerPlanilla, reconocer } from "./planilla.ts";

test("lee lo pegado de Excel y un CSV con comillas", () => {
  assert.deepEqual(leerPlanilla("a\tb\r\n1\t2\r\n"), [["a", "b"], ["1", "2"]]);
  assert.deepEqual(leerPlanilla('a;b\n"uno; dos";"dice ""hola"""'), [["a", "b"], ["uno; dos", 'dice "hola"']]);
});

test("entiende los precios escritos de las dos formas", () => {
  assert.equal(leerMonto("$ 41.200"), 41200);
  assert.equal(leerMonto("41.200,50"), 41201);
  assert.equal(leerMonto("41,200.49"), 41200);
  assert.equal(leerMonto("41200"), 41200);
});

test("reconoce los títulos y separa nuevos, cambios, iguales y errores", () => {
  const [titulos, ...filas] = leerPlanilla(PLANILLA);
  const columnas = reconocer(titulos);
  assert.deepEqual(columnas, ["sku", "nombre", "presentacion", "precio", "stock", "rubro"]);
  assert.deepEqual(comparar(filas, columnas, PRODUCTOS).map((f) => f.tipo), ["cambia", "cambia", "igual", "nuevo", "nuevo", "error"]);
});

test("valida y crea códigos de barras", () => {
  assert.ok(codigoValido("4006381333931"));
  assert.ok(codigoValido("96385074"));
  assert.ok(codigoValido("036000291452"));
  assert.ok(!codigoValido("4006381333932"));
  assert.ok(codigoValido(codigoPropio(7)));
  assert.ok(PRODUCTOS.every((p) => codigoValido(p.codigo)));
  assert.equal(barrasDe("4006381333931").length, 95);
});
