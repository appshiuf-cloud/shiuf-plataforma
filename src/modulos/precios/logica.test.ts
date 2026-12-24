import assert from "node:assert/strict";
import { test } from "node:test";
import { PRODUCTOS, PUBLICACIONES, VENDEDORES } from "./ejemplo.ts";
import { alertasDe, diferencia, esAlerta, textoDiferencia } from "./logica.ts";

test("avisa solo por debajo del mínimo y de la tolerancia", () => {
  assert.equal(esAlerta(9990, 10000, 0), true);
  assert.equal(esAlerta(9900, 10000, 2), false);
  assert.equal(esAlerta(9799, 10000, 2), true);
  assert.equal(esAlerta(10000, 10000, 0), false);
});

test("un producto sin mínimo cargado nunca genera alertas", () => {
  assert.equal(esAlerta(1, 0, 0), false);
  assert.equal(diferencia(1, 0), 0);
});

test("las alertas van de la peor a la más leve", () => {
  const lista = alertasDe(PUBLICACIONES, PRODUCTOS, 2).map((a) => a.diferencia);
  assert.ok(lista.length > 0);
  assert.deepEqual(lista, [...lista].sort((a, b) => a - b));
});

test("subir la tolerancia nunca suma alertas", () => {
  const con = (t: number) => alertasDe(PUBLICACIONES, PRODUCTOS, t).length;
  assert.ok(con(0) >= con(5) && con(5) >= con(15));
});

test("el texto de la diferencia se lee solo", () => {
  assert.equal(textoDiferencia(-12.4, (x, d) => x.replace("{n}", String(d?.n))), "12 % menos");
  assert.equal(textoDiferencia(3, (x, d) => x.replace("{n}", String(d?.n))), "3 % más");
  assert.equal(textoDiferencia(0, (x, d) => x.replace("{n}", String(d?.n))), "Igual");
});

test("cada publicación apunta a un producto y un vendedor que existen, y termina en su precio de hoy", () => {
  for (const x of PUBLICACIONES) {
    assert.ok(PRODUCTOS.some((p) => p.id === x.productoId));
    assert.ok(VENDEDORES.some((v) => v.id === x.vendedorId));
    assert.equal(x.historia.at(-1), x.precio);
  }
});
