import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const carpeta = new URL("../", import.meta.url);
const leer = (ruta: string) => readFileSync(new URL(ruta, carpeta), "utf8");

export type Fila = Record<string, unknown>;

/** Una base Postgres en memoria con todas las migraciones y dos empresas inventadas. */
export async function crearBase() {
  const pg = new PGlite();
  await pg.exec(leer("pruebas/supabase.sql"));
  for (const archivo of readdirSync(new URL("migraciones", carpeta)).sort()) await pg.exec(leer(`migraciones/${archivo}`));

  /** Consulta como administrador, sin permisos de por medio. */
  const admin = async (sql: string, valores: unknown[] = []) => (await pg.query<Fila>(sql, valores)).rows;

  /** Consulta como lo haría la app con la sesión de esa persona. Sin persona, como alguien que no entró. */
  const como = (persona: string | null) => (sql: string, valores: unknown[] = []) =>
    pg.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [persona ? JSON.stringify({ sub: persona }) : ""]);
      await tx.exec(`set local role ${persona ? "authenticated" : "anon"}`);
      return (await tx.query<Fila>(sql, valores)).rows;
    });

  const alta = async (sql: string, valores: unknown[] = []) => String((await admin(sql, valores))[0].id);
  const usuario = (mail: string) => alta("insert into auth.users (email, email_confirmed_at) values ($1, now()) returning id", [mail]);
  const empresa = (direccion: string, modulos = ["mayorista", "precios"]) =>
    alta("insert into public.empresas (nombre, direccion, modulos, compra_minima, dolar, tolerancia_precio) values ($1, $1, $2, 1000, 1500, 5) returning id", [direccion, modulos]);
  const miembro = async (empresaId: string, rol: string) => {
    const mail = `${rol}-${empresaId.slice(0, 8)}@ejemplo.com`;
    const id = await usuario(mail);
    await admin("insert into public.miembros (empresa_id, usuario_id, nombre, mail, rol) values ($1, $2, $3, $4, $5)", [empresaId, id, rol, mail, rol]);
    return id;
  };
  const producto = (empresaId: string, nombre: string, precio: number, stock: number | null, moneda = "ARS") =>
    alta("insert into public.productos (empresa_id, nombre, precio, stock, moneda) values ($1, $2, $3, $4, $5) returning id", [empresaId, nombre, precio, stock, moneda]);
  const cliente = async (empresaId: string, nombre: string, descuento = 0, aprobado = true) => {
    const mail = `${nombre}-${empresaId.slice(0, 8)}@ejemplo.com`;
    const usuarioId = await usuario(mail);
    const id = await alta("insert into public.clientes (empresa_id, usuario_id, nombre, mail, descuento, aprobado, nota) values ($1, $2, $3, $4, $5, $6, 'interna') returning id", [empresaId, usuarioId, nombre, mail, descuento, aprobado]);
    return { id, usuario: usuarioId };
  };

  return { pg, admin, como, usuario, empresa, miembro, producto, cliente };
}
