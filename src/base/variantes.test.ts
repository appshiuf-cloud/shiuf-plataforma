import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COMBINACIONES, GRUPOS, GRUPOS_EN_ORDEN, INICIAL, completar } from "./variantes.ts";

test("lo guardado que ya no existe vuelve a lo inicial", () => {
  assert.deepEqual(completar({}), INICIAL);
  assert.deepEqual(completar({ menu: "noche", boton: "inventado" }), { ...INICIAL, menu: "noche" });
});

test("cada combinación usa opciones que existen y ninguna se repite", () => {
  for (const { nombre, eleccion } of COMBINACIONES) assert.deepEqual(completar(eleccion), eleccion, nombre);
  assert.equal(new Set(COMBINACIONES.map((c) => JSON.stringify(c.eleccion))).size, COMBINACIONES.length);
});

test("cada opción tiene su dibujo", () => {
  const css = readFileSync(`${import.meta.dirname}/diseno/variantes.css`, "utf8");
  for (const grupo of GRUPOS_EN_ORDEN) for (const opcion of Object.keys(GRUPOS[grupo].opciones)) {
    if (grupo === "menu" && opcion === "orbita") continue; // Es la forma base, en marco.css.
    assert.ok(css.includes(`[data-${grupo}="${opcion}"]`), `${grupo} ${opcion}`);
  }
});
