import assert from "node:assert/strict";
import { test } from "node:test";
import { CLIENTES, PEDIDOS, PRODUCTOS } from "./ejemplo.ts";
import { CAMINO, ESTADOS, cantidadPosible, deEmpresa, faltaParaElMinimo, totales, deudaDe } from "./logica.ts";

const renglon = (precio: number, cantidad: number) => ({ productoId: "x", nombre: "x", precio, cantidad });

test("el total descuenta la lista del cliente", () => {
  assert.deepEqual(totales([renglon(1000, 3), renglon(500, 2)], 10), { subtotal: 4000, rebaja: 400, total: 3600 });
  assert.deepEqual(totales([], 10), { subtotal: 0, rebaja: 0, total: 0 });
});

test("la compra mínima avisa cuánto falta y nunca da negativo", () => {
  assert.equal(faltaParaElMinimo(90000, 150000), 60000);
  assert.equal(faltaParaElMinimo(200000, 150000), 0);
});

test("no se puede pedir más de lo que hay", () => {
  const producto = { ...PRODUCTOS[0], stock: 5 };
  assert.equal(cantidadPosible(producto, 9), 5);
  assert.equal(cantidadPosible(producto, -1), 0);
  assert.equal(cantidadPosible(producto, Number.NaN), 0);
  assert.equal(cantidadPosible({ ...producto, stock: null }, 40), 40);
});

test("los estados avanzan en orden y terminan en entregado", () => {
  CAMINO.slice(0, -1).forEach((estado, i) => assert.equal(ESTADOS[estado].siguiente, CAMINO[i + 1]));
  assert.equal(ESTADOS.entregado.siguiente, undefined);
});

test("una empresa no ve datos de otra", () => {
  for (const lista of [PRODUCTOS, CLIENTES, PEDIDOS]) {
    assert.ok(deEmpresa<{ empresaId: string }>(lista, "anden").every((x) => x.empresaId === "anden"));
    assert.equal(deEmpresa<{ empresaId: string }>(lista, "empresa-nueva").length, 0);
  }
});

test("cada pedido de ejemplo apunta a un cliente de su empresa", () => {
  for (const p of PEDIDOS) assert.equal(CLIENTES.find((c) => c.id === p.clienteId)?.empresaId, p.empresaId);
});

test("se debe solo lo entregado sin cobrar", () => {
  const base = { ...PEDIDOS[0], renglones: [{ productoId: "x", nombre: "x", precio: 100, cantidad: 2 }], descuento: 10 };
  const con = (estado: typeof base.estado, pagado: boolean) => ({ ...base, estado, pagado });
  assert.equal(deudaDe([con("entregado", false), con("entregado", true), con("nuevo", false), con("cancelado", false)]), 180);
});
