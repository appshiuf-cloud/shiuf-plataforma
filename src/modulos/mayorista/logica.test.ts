import assert from "node:assert/strict";
import { test } from "node:test";
import { CLIENTES, PEDIDOS, PRODUCTOS } from "./ejemplo.ts";
import { CAMINO, ESTADOS, ajustarPrecio, cantidadPosible, controlar, deEmpresa, deudaDe, enPesos, faltaParaElMinimo, margen, moverPorPedido, totales } from "./logica.ts";

const renglon = (precio: number, cantidad: number) => ({ productoId: "x", nombre: "x", precio, cantidad });

test("el total descuenta la lista del cliente", () => {
  assert.deepEqual(totales([renglon(1000, 3), renglon(500, 2)], 10), { subtotal: 4000, rebaja: 400, envio: 0, total: 3600 });
  assert.deepEqual(totales([], 10), { subtotal: 0, rebaja: 0, envio: 0, total: 0 });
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
  const base = { ...PEDIDOS[0], envio: 0, renglones: [{ productoId: "x", nombre: "x", precio: 100, cantidad: 2 }], descuento: 10 };
  const con = (estado: typeof base.estado, pagado: boolean) => ({ ...base, estado, pagado });
  assert.equal(deudaDe([con("entregado", false), con("entregado", true), con("nuevo", false), con("cancelado", false)]), 180);
});

const producto = PRODUCTOS[0];
const pedido = { ...PEDIDOS[0], controlado: {}, renglones: [renglon(100, 2)] };

test("el envío suma al total y no lleva descuento", () => {
  assert.equal(totales([renglon(1000, 1)], 10, 500).total, 1400);
});

test("los productos en dólares pasan por la cotización", () => {
  assert.equal(enPesos({ precio: 24, moneda: "USD" }, 1500), 36000);
  assert.equal(enPesos({ precio: 24, moneda: "ARS" }, 1500), 24);
});

test("el margen es sobre el precio y no inventa si falta un dato", () => {
  assert.equal(margen(1000, 600), 40);
  assert.equal(margen(1000, 1200), -20);
  assert.equal(margen(1000, 0), null);
});

test("el cambio masivo redondea y no baja de cero", () => {
  assert.equal(ajustarPrecio(38500, 10, 100), 42400);
  assert.equal(ajustarPrecio(38500, -100, 100), 0);
});

test("un pedido descuenta stock y al cancelarlo vuelve", () => {
  const stock = (p: typeof producto) => ({ ...p, id: "x", stock: 5 });
  const [bajo] = moverPorPedido([stock(producto)], pedido.renglones, -1);
  assert.equal(bajo.stock, 3);
  assert.equal(moverPorPedido([bajo], pedido.renglones, 1)[0].stock, 5);
  assert.equal(moverPorPedido([{ ...producto, id: "x", stock: null }], pedido.renglones, -1)[0].stock, null);
});

test("el control del pedido cuenta, frena lo que sobra y avisa lo ajeno", () => {
  const uno = controlar(pedido, "x");
  assert.deepEqual([uno.resultado, uno.completo], ["bien", false]);
  const dos = controlar({ ...pedido, controlado: uno.controlado }, "x");
  assert.deepEqual([dos.resultado, dos.completo], ["bien", true]);
  assert.equal(controlar({ ...pedido, controlado: dos.controlado }, "x").resultado, "sobra");
  assert.equal(controlar(pedido, "otro").resultado, "ajeno");
});
