import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { enPesos, totales } from "../../src/modulos/mayorista/logica.ts";
import { esAlerta } from "../../src/modulos/precios/logica.ts";
import { crearBase } from "./base.ts";

let b: Awaited<ReturnType<typeof crearBase>>;
let empresa: string, duenio: string, comprador: { id: string; usuario: string };

before(async () => {
  b = await crearBase();
  empresa = await b.empresa("norte");
  duenio = await b.miembro(empresa, "duenio");
  comprador = await b.cliente(empresa, "almacen", 7.5);
});
after(() => b.pg.close());

type Pedidos = [producto: string, cantidad: number][];
const comoRenglones = (pedidos: Pedidos) => JSON.stringify(pedidos.map(([producto_id, cantidad]) => ({ producto_id, cantidad })));
const pedir = async (pedidos: Pedidos, quien = comprador.usuario, clave = randomUUID()) =>
  String((await b.como(quien)("select public.crear_pedido($1, $2, $3, $4) as id", [empresa, comprador.id, comoRenglones(pedidos), clave]))[0].id);
const stock = async (producto: string) => (await b.admin("select stock from public.productos where id = $1", [producto]))[0].stock;
const mover = (pedido: string, estado: string) => b.como(duenio)("select public.mover_pedido($1, $2)", [pedido, estado]);
const total = async (pedido: string) => Number((await b.como(comprador.usuario)("select public.total_pedido($1) as t", [pedido]))[0].t);

test("el total es el mismo que calcula la pantalla", async () => {
  const pesos = await b.producto(empresa, "Yerba", 1234.5, 50);
  const dolares = await b.producto(empresa, "Termo", 12.35, null, "USD");
  const pedido = await pedir([[pesos, 3], [dolares, 2]]);
  const renglones = [
    { productoId: pesos, nombre: "", precio: 1234.5, cantidad: 3 },
    { productoId: dolares, nombre: "", precio: enPesos({ precio: 12.35, moneda: "USD" }, 1500), cantidad: 2 },
  ];
  assert.equal(await total(pedido), totales(renglones, 7.5).total);
});

test("pedir descuenta stock y cancelar lo devuelve una sola vez", async () => {
  const [con, sin] = [await b.producto(empresa, "Miel", 2000, 10), await b.producto(empresa, "Flete", 500, null)];
  const pedido = await pedir([[con, 4], [sin, 1]]);
  assert.equal(await stock(con), 6);
  await mover(pedido, "cancelado");
  await mover(pedido, "cancelado");
  assert.equal(await stock(con), 10);
  assert.equal(await stock(sin), null);
  const movimientos = await b.como(duenio)("select cambio, queda from public.movimientos where producto_id = $1 order by id", [con]);
  assert.deepEqual(movimientos, [{ cambio: -4, queda: 6 }, { cambio: 4, queda: 10 }]);
});

test("si algo falla no queda nada a medias", async () => {
  const [hay, poco] = [await b.producto(empresa, "Té", 2000, 10), await b.producto(empresa, "Café", 2000, 1)];
  const cuantos = async () => (await b.admin("select count(*)::int as n from public.pedidos"))[0].n;
  const antes = await cuantos();
  await assert.rejects(pedir([[hay, 2], [poco, 2]]), /De Café quedan 1/);
  assert.equal(await stock(hay), 10);
  assert.equal(await cuantos(), antes);
});

test("el mismo pedido enviado dos veces se guarda una", async () => {
  const producto = await b.producto(empresa, "Dulce", 2000, 10);
  const clave = randomUUID();
  const uno = await pedir([[producto, 1]], comprador.usuario, clave);
  assert.equal(await pedir([[producto, 1]], comprador.usuario, clave), uno);
  assert.equal(await stock(producto), 9);
  const siguiente = await pedir([[producto, 1]]);
  const numeros = await b.admin("select numero from public.pedidos where id in ($1, $2) order by numero", [uno, siguiente]);
  assert.equal(Number(numeros[1].numero) - Number(numeros[0].numero), 1, "la numeración no saltea");
});

test("la compra mínima corre para el cliente y no para el equipo", async () => {
  const barato = await b.producto(empresa, "Caramelo", 100, 100);
  await assert.rejects(pedir([[barato, 2]]), /compra mínima/);
  assert.equal(await stock(barato), 100);
  await pedir([[barato, 2]], duenio);
  assert.equal(await stock(barato), 98);
});

test("no se compra lo archivado, sin precio, de cantidad rara ni sin aprobación", async () => {
  const producto = await b.producto(empresa, "Queso", 2000, 10);
  for (const cantidad of [0, -3]) await assert.rejects(pedir([[producto, cantidad]]), /cantidad/);
  await assert.rejects(pedir([]), /no tiene productos/);
  await b.como(duenio)("update public.productos set archivado = true where id = $1", [producto]);
  await assert.rejects(pedir([[producto, 1]]), /ya no está en la lista/);
  await assert.rejects(pedir([[await b.producto(empresa, "Regalo", 0, 10), 1]]), /ya no está en la lista/);
  const nuevo = await b.cliente(empresa, "sin-aprobar", 0, false);
  await assert.rejects(b.como(nuevo.usuario)("select public.crear_pedido($1, $2, '[]', $3)", [empresa, nuevo.id, randomUUID()]), /aprobado/);
  assert.deepEqual(await b.como(nuevo.usuario)("select * from public.mi_lista($1)", [empresa]), []);
});

test("el pedido avanza de a un paso", async () => {
  const pedido = await pedir([[await b.producto(empresa, "Arroz", 2000, 10), 1]]);
  await assert.rejects(mover(pedido, "entregado"), /no puede pasar/);
  for (const estado of ["confirmado", "preparado", "entregado"]) await mover(pedido, estado);
  await assert.rejects(mover(pedido, "cancelado"), /no puede pasar/);
});

test("editar acomoda el stock y respeta el precio que ya tenía", async () => {
  const [a, c] = [await b.producto(empresa, "Fideos", 2000, 10), await b.producto(empresa, "Salsa", 1000, 10)];
  const pedido = await pedir([[a, 5]]);
  await b.como(duenio)("update public.productos set precio = 9999 where id = $1", [a]);
  await b.como(duenio)("select public.editar_pedido($1, $2)", [pedido, comoRenglones([[a, 2], [c, 3]])]);
  assert.deepEqual([await stock(a), await stock(c)], [8, 7]);
  assert.equal(await total(pedido), 6475);
});

test("el escáner cuenta, avisa si sobra y si no va", async () => {
  const [a, otro] = [await b.producto(empresa, "Atún", 2000, 10), await b.producto(empresa, "Sal", 2000, 10)];
  const pedido = await pedir([[a, 2]]);
  const leer = async (producto: string) => (await b.como(duenio)("select public.controlar_pedido($1, $2) as r", [pedido, producto]))[0].r;
  assert.deepEqual([await leer(a), await leer(a), await leer(a), await leer(otro)], ["bien", "bien", "sobra", "ajeno"]);
});

test("las alertas de precio son las mismas que en la pantalla", async () => {
  const [{ id: producto }] = await b.admin("insert into public.precios_productos (empresa_id, nombre, minimo) values ($1, 'Té', 1000) returning id", [empresa]);
  const [{ id: vendedor }] = await b.admin("insert into public.precios_vendedores (empresa_id, nombre) values ($1, 'Vende') returning id", [empresa]);
  const precios = [900, 949.99, 950, 1000, 1100];
  for (const precio of precios) await b.admin("insert into public.precios_publicaciones (empresa_id, producto_id, vendedor_id, origen, precio) values ($1, $2, $3, $4, $5)", [empresa, producto, vendedor, `P${precio}`, precio]);
  const alertas = async () => (await b.como(duenio)("select precio, avisada from public.precios_alertas order by precio")).map((x) => ({ precio: Number(x.precio), avisada: x.avisada }));
  assert.deepEqual((await alertas()).map((x) => x.precio), precios.filter((p) => esAlerta(p, 1000, 5)));

  await b.como(duenio)("update public.precios_publicaciones set avisada = true where origen = 'P900'");
  await b.admin("update public.precios_publicaciones set precio = 850 where origen = 'P900'");
  assert.deepEqual((await alertas())[0], { precio: 850, avisada: false }, "si vuelve a bajar, hay que avisar de nuevo");
  assert.equal((await b.como(duenio)("select h.precio from public.precios_historia h join public.precios_publicaciones p on p.id = h.publicacion_id where p.origen = 'P900'")).length, 2);
});
