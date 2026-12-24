-- Lo común a todos los módulos: empresas, equipo, permisos y registro de cambios.
-- Regla general: toda tabla lleva empresa_id y tiene sus permisos acá, en la base.
-- Aunque una pantalla se equivoque, una empresa no puede leer ni tocar lo de otra.

-- Nada queda abierto por descuido: cada permiso se da a mano.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- Funciones internas. Este esquema no se publica en la API.
create schema privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

create type public.rol as enum ('duenio', 'encargado', 'vendedor');

create table public.empresas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(trim(nombre)) between 1 and 80),
  color text not null default '#1b45e6' check (color ~ '^#[0-9a-fA-F]{6}$'),
  -- Subdominio: "anden" es anden.shiuf.io.
  direccion text not null unique check (direccion ~ '^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$'),
  modulos text[] not null default '{}' check (modulos <@ array['mayorista', 'precios']),
  compra_minima numeric(14, 2) not null default 0 check (compra_minima >= 0),
  entregas text[] not null default '{}',
  pagos text[] not null default '{}',
  tolerancia_precio numeric(5, 2) not null default 0 check (tolerancia_precio between 0 and 100),
  dolar numeric(12, 2) not null default 0 check (dolar >= 0),
  iva_incluido boolean not null default true,
  mail text not null default '',
  telefono text not null default '',
  creada timestamptz not null default now()
);

create table public.miembros (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas on delete cascade,
  -- Vacío hasta que la persona entra por primera vez con ese mail.
  usuario_id uuid references auth.users on delete set null,
  nombre text not null default '',
  mail text not null check (mail = lower(trim(mail)) and mail like '%_@_%'),
  rol public.rol not null default 'vendedor',
  creado timestamptz not null default now(),
  unique (empresa_id, mail),
  unique (empresa_id, usuario_id)
);
create index on public.miembros (usuario_id);

create table public.conexiones (
  empresa_id uuid not null references public.empresas on delete cascade,
  -- Id del catálogo de conexiones. Las claves no se guardan acá: van en el almacén de secretos.
  tipo text not null check (tipo ~ '^[a-z]{2,20}$'),
  stock_manda text not null default 'shiuf' check (stock_manda in ('shiuf', 'afuera')),
  envia text[] not null default '{}',
  ultima timestamptz,
  primary key (empresa_id, tipo)
);

-- Qué puede hacer cada rol. Tiene que coincidir con src/base/permisos.ts: lo controla una prueba.
create table privado.permisos (rol public.rol, accion text, primary key (rol, accion));
insert into privado.permisos values
  ('duenio', 'configurar'), ('duenio', 'equipo'), ('duenio', 'productos'), ('duenio', 'clientes'), ('duenio', 'pedidos'), ('duenio', 'alertas'),
  ('encargado', 'productos'), ('encargado', 'clientes'), ('encargado', 'pedidos'), ('encargado', 'alertas'),
  ('vendedor', 'pedidos');

-- Las empresas de quien está usando el sistema. Con `modulo`, solo las que lo tienen contratado.
create function privado.mis_empresas(modulo text default null) returns setof uuid
language sql stable security definer set search_path = '' as $$
  select m.empresa_id
  from public.miembros m join public.empresas e on e.id = m.empresa_id
  where m.usuario_id = (select auth.uid()) and (modulo is null or modulo = any (e.modulos))
$$;

-- Las empresas donde además puede hacer algo.
create function privado.empresas_con(accion text, modulo text default null) returns setof uuid
language sql stable security definer set search_path = '' as $$
  select m.empresa_id
  from public.miembros m
  join public.empresas e on e.id = m.empresa_id
  join privado.permisos p on p.rol = m.rol and p.accion = empresas_con.accion
  where m.usuario_id = (select auth.uid()) and (modulo is null or modulo = any (e.modulos))
$$;
grant execute on function privado.mis_empresas(text), privado.empresas_con(text, text) to authenticated;

-- Para el comienzo de cada función que escribe.
create function privado.exigir(empresa uuid, accion text, modulo text default null) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from privado.empresas_con(accion, modulo) x where x = empresa) then
    raise exception 'No tenés permiso para hacer esto.' using errcode = '42501';
  end if;
end $$;

alter table public.empresas enable row level security;
alter table public.miembros enable row level security;
alter table public.conexiones enable row level security;
alter table privado.permisos enable row level security;

create policy "ver las propias" on public.empresas for select to authenticated
  using (id in (select privado.mis_empresas()));
create policy "configurar" on public.empresas for update to authenticated
  using (id in (select privado.empresas_con('configurar')))
  with check (id in (select privado.empresas_con('configurar')));
grant select on public.empresas to authenticated;
-- Los módulos contratados y la dirección los cambia SHIUF, no la empresa.
grant update (nombre, color, compra_minima, entregas, pagos, tolerancia_precio, dolar, iva_incluido, mail, telefono)
  on public.empresas to authenticated;

create policy "ver el equipo" on public.miembros for select to authenticated
  using (empresa_id in (select privado.mis_empresas()));
create policy "invitar" on public.miembros for insert to authenticated
  with check (empresa_id in (select privado.empresas_con('equipo')));
create policy "cambiar" on public.miembros for update to authenticated
  using (empresa_id in (select privado.empresas_con('equipo')))
  with check (empresa_id in (select privado.empresas_con('equipo')));
create policy "sacar" on public.miembros for delete to authenticated
  using (empresa_id in (select privado.empresas_con('equipo')));
grant select, delete on public.miembros to authenticated;
-- usuario_id no se escribe a mano: nadie puede ponerse en el lugar de otro.
grant insert (empresa_id, nombre, mail, rol), update (nombre, rol) on public.miembros to authenticated;

create policy "ver" on public.conexiones for select to authenticated
  using (empresa_id in (select privado.empresas_con('configurar')));
create policy "cambiar" on public.conexiones for all to authenticated
  using (empresa_id in (select privado.empresas_con('configurar')))
  with check (empresa_id in (select privado.empresas_con('configurar')));
grant select, delete, insert (empresa_id, tipo, stock_manda, envia), update (stock_manda, envia) on public.conexiones to authenticated;

-- Una empresa nunca se queda sin dueño.
create function privado.cuidar_duenio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.rol = 'duenio' and (tg_op = 'DELETE' or new.rol <> 'duenio') then
    -- Dos bajas a la vez esperan su turno. Si se borra la empresa entera, no hay nada que cuidar.
    perform 1 from public.empresas where id = old.empresa_id for update;
    if found and not exists (select 1 from public.miembros where empresa_id = old.empresa_id and rol = 'duenio' and id <> old.id) then
      raise exception 'La empresa necesita al menos un dueño.' using errcode = '23514';
    end if;
  end if;
  return case tg_op when 'DELETE' then old else new end;
end $$;
create trigger cuidar_duenio before update of rol or delete on public.miembros
  for each row execute function privado.cuidar_duenio();

-- Registro: quién cambió qué y cuándo. Nadie lo puede editar.
create table public.registro (
  id bigint generated always as identity primary key,
  empresa_id uuid not null references public.empresas on delete cascade,
  usuario_id uuid,
  cuando timestamptz not null default now(),
  tabla text not null,
  fila text not null,
  accion text not null check (accion in ('alta', 'cambio', 'baja')),
  -- Solo los campos que cambiaron: {"precio": {"antes": 10, "ahora": 12}}
  cambios jsonb not null default '{}'
);
create index on public.registro (empresa_id, cuando desc);
alter table public.registro enable row level security;
create policy "ver" on public.registro for select to authenticated
  using (empresa_id in (select privado.empresas_con('configurar')));
grant select on public.registro to authenticated;

create function privado.anotar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  antes jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  ahora jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  quedo jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  empresa uuid := coalesce(quedo ->> 'empresa_id', quedo ->> 'id')::uuid;
  distinto jsonb;
begin
  if tg_op = 'UPDATE' then
    select coalesce(jsonb_object_agg(a.key, jsonb_build_object('antes', antes -> a.key, 'ahora', a.value)), '{}')
      into distinto from jsonb_each(ahora) a where a.value is distinct from antes -> a.key;
    if distinto = '{}' then return null; end if;
  end if;
  -- Al borrar la empresa entera, su registro se va con ella.
  if tg_op = 'DELETE' and not exists (select 1 from public.empresas where id = empresa) then return null; end if;
  insert into public.registro (empresa_id, usuario_id, tabla, fila, accion, cambios)
  values (empresa, (select auth.uid()), tg_table_name, coalesce(quedo ->> 'id', quedo ->> 'tipo', quedo ->> 'producto_id', ''),
    case tg_op when 'INSERT' then 'alta' when 'UPDATE' then 'cambio' else 'baja' end, coalesce(distinto, '{}'));
  return null;
end $$;
create trigger anotar after insert or update on public.empresas for each row execute function privado.anotar();
create trigger anotar after insert or update or delete on public.miembros for each row execute function privado.anotar();
create trigger anotar after insert or update or delete on public.conexiones for each row execute function privado.anotar();
