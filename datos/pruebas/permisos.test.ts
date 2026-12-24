import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { puede, type Accion } from "../../src/base/permisos.ts";
import type { Rol } from "../../src/base/tipos.ts";
import { crearBase } from "./base.ts";

let b: Awaited<ReturnType<typeof crearBase>>;
let norte: string, sur: string, duenio: string, vendedor: string, encargado: string, ajeno: string;
let yerba: string, comprador: { id: string; usuario: string }, delSur: { id: string; usuario: string };

before(async () => {
  b = await crearBase();
  [norte, sur] = [await b.empresa("norte"), await b.empresa("sur")];
  [duenio, encargado, vendedor] = [await b.miembro(norte, "duenio"), await b.miembro(norte, "encargado"), await b.miembro(norte, "vendedor")];
  ajeno = await b.miembro(sur, "duenio");
  yerba = await b.producto(norte, "Yerba", 1000, 50);
  const azucar = await b.producto(sur, "Azúcar", 1000, 50);
  [comprador, delSur] = [await b.cliente(norte, "almacen"), await b.cliente(sur, "kiosco")];
  // Un dato de cada tabla en las dos empresas, para que "no ve nada" signifique algo.
  for (const [empresa, producto, cliente, jefe] of [[norte, yerba, comprador, duenio], [sur, azucar, delSur, ajeno]] as const) {
    await b.admin("insert into public.costos values ($1, $2, 500)", [producto, empresa]);
    await b.admin("insert into public.conexiones (empresa_id, tipo) values ($1, 'wix')", [empresa]);
    await b.como(cliente.usuario)("select public.crear_pedido($1, $2, $3, $4)", [empresa, cliente.id, JSON.stringify([{ producto_id: producto, cantidad: 2 }]), randomUUID()]);
    await b.como(jefe)("insert into public.precios_productos (empresa_id, nombre, minimo) values ($1, 'Té', 100)", [empresa]);
    await b.admin("insert into public.precios_vendedores (empresa_id, nombre) values ($1, 'Vende')", [empresa]);
    await b.admin(`insert into public.precios_publicaciones (empresa_id, producto_id, vendedor_id, origen, precio)
      select $1, p.id, v.id, 'X1', 80 from public.precios_productos p, public.precios_vendedores v where p.empresa_id = $1 and v.empresa_id = $1`, [empresa]);
  }
});
after(() => b.pg.close());

const tablas = async () =>
  (await b.admin("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'v') order by 1")).map((x) => String(x.relname));
const falla = (promesa: Promise<unknown>, motivo: RegExp) => assert.rejects(promesa, motivo);

test("todas las tablas tienen los permisos prendidos", async () => {
  assert.deepEqual(await b.admin("select relname from pg_class where relnamespace in ('public'::regnamespace, 'privado'::regnamespace) and relkind = 'r' and not relrowsecurity"), []);
});

test("cada empresa ve solo lo suyo, tabla por tabla", async () => {
  for (const tabla of await tablas()) {
    const columna = tabla === "empresas" ? "id" : "empresa_id";
    for (const [persona, propia] of [[duenio, norte], [ajeno, sur]]) {
      const filas = await b.como(persona)(`select distinct ${columna} as empresa from public.${tabla}`);
      assert.deepEqual(filas, [{ empresa: propia }], `${tabla} mostró lo que no debía`);
    }
  }
});

test("sin entrar no se lee ninguna tabla, solo el nombre de la tienda", async () => {
  for (const tabla of await tablas()) await falla(b.como(null)(`select * from public.${tabla}`), /permission denied/);
  assert.deepEqual(await b.como(null)("select nombre from public.tienda('norte')"), [{ nombre: "norte" }]);
  await falla(b.como(null)("select * from public.mi_lista($1)", [norte]), /permission denied/);
});

test("quien entró pero no es de ninguna empresa no ve nada", async () => {
  const suelto = await b.usuario("suelto@ejemplo.com");
  for (const tabla of await tablas()) assert.deepEqual(await b.como(suelto)(`select * from public.${tabla}`), [], tabla);
});

test("no se puede escribir en otra empresa", async () => {
  await falla(b.como(ajeno)("insert into public.productos (empresa_id, nombre) values ($1, 'Intruso')", [norte]), /row-level security/);
  assert.deepEqual(await b.como(ajeno)("update public.productos set precio = 1 where id = $1 returning id", [yerba]), []);
  assert.deepEqual(await b.como(ajeno)("delete from public.productos where id = $1 returning id", [yerba]), []);
  await falla(b.como(ajeno)("select public.poner_stock($1, 0)", [yerba]), /permiso/);
  const [{ id }] = await b.admin("select id from public.pedidos where empresa_id = $1", [norte]);
  await falla(b.como(ajeno)("select public.mover_pedido($1, 'cancelado')", [id]), /permiso/);
  await falla(b.como(ajeno)("select public.editar_pedido($1, '[]')", [id]), /permiso/);
  await falla(b.como(ajeno)("select public.controlar_pedido($1, $2)", [id, yerba]), /permiso/);
});

test("ni el administrador puede cruzar datos de dos empresas", async () => {
  await falla(b.admin("insert into public.costos values ($1, $2, 1)", [await b.producto(norte, "Café", 10, 1), sur]), /foreign key/);
});

test("los roles de la base son los de la app", async () => {
  const acciones: Accion[] = ["configurar", "equipo", "productos", "clientes", "pedidos", "alertas"];
  const enBase = (await b.admin("select rol::text || ' ' || accion as x from privado.permisos")).map((f) => String(f.x)).sort();
  const enApp = (["duenio", "encargado", "vendedor"] as Rol[]).flatMap((rol) => acciones.filter((a) => puede(rol, a)).map((a) => `${rol} ${a}`)).sort();
  assert.deepEqual(enBase, enApp);
});

test("cada rol hace solo lo suyo", async () => {
  assert.deepEqual(await b.como(vendedor)("update public.productos set precio = 1 where id = $1 returning id", [yerba]), []);
  assert.deepEqual(await b.como(vendedor)("select * from public.costos"), [], "el vendedor no ve costos");
  assert.deepEqual(await b.como(vendedor)("select * from public.precios_alertas"), []);
  await falla(b.como(vendedor)("select public.poner_stock($1, 0)", [yerba]), /permiso/);
  assert.equal((await b.como(encargado)("update public.productos set precio = 1000 where id = $1 returning id", [yerba])).length, 1);
  assert.deepEqual(await b.como(encargado)("update public.empresas set nombre = 'Otra' returning id"), []);
  await falla(b.como(encargado)("insert into public.miembros (empresa_id, mail, rol) values ($1, 'x@ejemplo.com', 'duenio')", [norte]), /row-level security/);
  assert.deepEqual(await b.como(encargado)("update public.miembros set rol = 'duenio' returning id"), []);
});

test("nadie se salta el stock, los módulos ni la identidad escribiendo directo", async () => {
  await falla(b.como(duenio)("update public.productos set stock = 9 where id = $1", [yerba]), /permission denied/);
  await falla(b.como(duenio)("update public.empresas set modulos = '{}'"), /permission denied/);
  await falla(b.como(duenio)("update public.miembros set usuario_id = $1", [ajeno]), /permission denied/);
  await falla(b.como(duenio)("update public.pedidos set estado = 'entregado'"), /permission denied/);
  await falla(b.como(duenio)("delete from public.registro"), /permission denied/);
  await falla(b.como(duenio)("select privado.devolver_stock(p, '') from public.pedidos p"), /permission denied/);
});

test("quien compra ve su lista y sus pedidos, y nada interno", async () => {
  const otro = await b.cliente(norte, "otro");
  const suyo = b.como(comprador.usuario);
  assert.equal((await suyo("select * from public.pedidos")).length, 1);
  assert.equal((await suyo("select * from public.renglones")).length, 1);
  for (const tabla of ["productos", "costos", "clientes", "movimientos", "empresas", "miembros", "registro"]) assert.deepEqual(await suyo(`select * from public.${tabla}`), [], tabla);
  const lista = await suyo("select * from public.mi_lista($1) where nombre = 'Yerba'", [norte]);
  assert.equal(lista.length, 1);
  assert.ok(!("costo" in lista[0]));
  assert.deepEqual(await suyo("select * from public.mi_lista($1)", [sur]), [], "ni la lista de otra empresa");
  assert.deepEqual(await b.como(otro.usuario)("select * from public.pedidos"), []);
  await falla(b.como(otro.usuario)("select public.crear_pedido($1, $2, '[]', $3)", [norte, comprador.id, randomUUID()]), /permiso/);
});

test("sin el módulo contratado no se entra a sus datos", async () => {
  const chica = await b.empresa("chica", ["precios"]);
  const jefe = await b.miembro(chica, "duenio");
  await b.producto(chica, "Sal", 10, 1);
  assert.deepEqual(await b.como(jefe)("select * from public.productos"), []);
  await falla(b.como(jefe)("insert into public.productos (empresa_id, nombre) values ($1, 'Otra')", [chica]), /row-level security/);
});

test("el primer ingreso une la cuenta por mail comprobado, y una sola vez", async () => {
  await b.como(duenio)("insert into public.miembros (empresa_id, nombre, mail, rol) values ($1, 'Ana', 'ana@ejemplo.com', 'vendedor')", [norte]);
  const [{ id: trucho }] = await b.admin("insert into auth.users (email) values ('ana@ejemplo.com') returning id");
  await b.como(String(trucho))("select public.tomar_accesos()");
  assert.deepEqual(await b.como(String(trucho))("select * from public.miembros"), [], "sin comprobar el mail no entra");
  const ana = await b.usuario("Ana@ejemplo.com");
  await b.como(ana)("select public.tomar_accesos()");
  assert.deepEqual(await b.como(ana)("select nombre from public.empresas"), [{ nombre: "norte" }]);
});

test("cambiar el mail de un cliente le saca el acceso al anterior", async () => {
  const c = await b.cliente(norte, "muda");
  assert.equal((await b.como(c.usuario)("select * from public.mi_ficha($1)", [norte])).length, 1);
  await b.como(encargado)("update public.clientes set mail = 'nuevo@ejemplo.com' where id = $1", [c.id]);
  assert.deepEqual(await b.como(c.usuario)("select * from public.mi_ficha($1)", [norte]), []);
});

test("la empresa no se queda sin dueño, y los cambios quedan registrados", async () => {
  await falla(b.como(duenio)("delete from public.miembros where usuario_id = $1", [duenio]), /al menos un dueño/);
  await falla(b.como(duenio)("update public.miembros set rol = 'vendedor' where usuario_id = $1", [duenio]), /al menos un dueño/);
  await b.como(duenio)("update public.productos set precio = 1200 where id = $1", [yerba]);
  const [ultimo] = await b.como(duenio)("select usuario_id, accion, cambios from public.registro where tabla = 'productos' order by id desc limit 1");
  assert.deepEqual(ultimo, { usuario_id: duenio, accion: "cambio", cambios: { precio: { antes: 1000, ahora: 1200 } } });
  assert.deepEqual(await b.como(encargado)("select * from public.registro"), []);
});

test("se puede dar de baja una empresa entera sin tocar a las demás", async () => {
  const antes = (await b.admin("select count(*)::int as n from public.pedidos where empresa_id = $1", [norte]))[0].n;
  await b.admin("delete from public.pedidos where empresa_id = $1", [sur]);
  await b.admin("delete from public.empresas where id = $1", [sur]);
  assert.deepEqual(await b.admin("select id from public.productos where empresa_id = $1", [sur]), []);
  assert.equal((await b.admin("select count(*)::int as n from public.pedidos where empresa_id = $1", [norte]))[0].n, antes);
});
