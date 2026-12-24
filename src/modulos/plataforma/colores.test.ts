import assert from "node:assert/strict";
import { test } from "node:test";
import { puede } from "../../base/permisos.ts";
import { direccionDe, comoPlata as plata } from "../../base/formato.ts";
import { COLORES } from "./colores.ts";

function luminancia(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test("el texto blanco se lee sobre todos los colores de marca", () => {
  for (const c of COLORES) assert.ok(1.05 / (luminancia(c) + 0.05) >= 4.5, c);
});

test("cada rol puede solo lo suyo", () => {
  assert.equal(puede("duenio", "configurar"), true);
  assert.equal(puede("encargado", "configurar"), false);
  assert.equal(puede("vendedor", "pedidos"), true);
  assert.equal(puede("vendedor", "productos"), false);
});

test("los formatos de la marca", () => {
  assert.equal(plata(85000), "$\u00a085.000");
  assert.equal(plata(85, "USD"), "US$\u00a085");
  assert.equal(direccionDe("Distribuidora Andén & Hijos"), "distribuidora-anden-hijos");
});
