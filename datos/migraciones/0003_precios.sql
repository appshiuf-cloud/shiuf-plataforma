-- SHIUF Precios: qué se vigila, quién lo vende y a cuánto.
-- Las publicaciones las carga el proceso que las busca. El equipo solo mira, pone mínimos y marca avisos.

create table public.precios_productos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 160),
  minimo numeric(14, 2) not null default 0 check (minimo >= 0),
  unique (empresa_id, id)
);

create table public.precios_vendedores (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas on delete cascade,
  nombre text not null,
  localidad text not null default '',
  unique (empresa_id, id)
);

create table public.precios_publicaciones (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null,
  producto_id uuid not null,
  vendedor_id uuid not null,
  -- Id de la publicación en el sitio de origen.
  origen text not null,
  precio numeric(14, 2) not null check (precio >= 0),
  cuotas text not null default '',
  desde timestamptz not null default now(),
  visto timestamptz not null default now(),
  avisada boolean not null default false,
  unique (empresa_id, id),
  unique (empresa_id, origen),
  foreign key (empresa_id, producto_id) references public.precios_productos (empresa_id, id) on delete cascade,
  foreign key (empresa_id, vendedor_id) references public.precios_vendedores (empresa_id, id) on delete cascade
);
create index on public.precios_publicaciones (empresa_id, producto_id);
create index on public.precios_publicaciones (empresa_id, vendedor_id);

create table public.precios_historia (
  empresa_id uuid not null,
  publicacion_id uuid not null,
  cuando timestamptz not null default now(),
  precio numeric(14, 2) not null,
  primary key (publicacion_id, cuando),
  foreign key (empresa_id, publicacion_id) references public.precios_publicaciones (empresa_id, id) on delete cascade
);
create index on public.precios_historia (empresa_id, publicacion_id);

alter table public.precios_productos enable row level security;
alter table public.precios_vendedores enable row level security;
alter table public.precios_publicaciones enable row level security;
alter table public.precios_historia enable row level security;

create policy "ver" on public.precios_productos for select to authenticated using (empresa_id in (select privado.empresas_con('alertas', 'precios')));
create policy "cargar" on public.precios_productos for insert to authenticated with check (empresa_id in (select privado.empresas_con('alertas', 'precios')));
create policy "cambiar" on public.precios_productos for update to authenticated
  using (empresa_id in (select privado.empresas_con('alertas', 'precios'))) with check (empresa_id in (select privado.empresas_con('alertas', 'precios')));
create policy "ver" on public.precios_vendedores for select to authenticated using (empresa_id in (select privado.empresas_con('alertas', 'precios')));
create policy "ver" on public.precios_publicaciones for select to authenticated using (empresa_id in (select privado.empresas_con('alertas', 'precios')));
create policy "marcar" on public.precios_publicaciones for update to authenticated
  using (empresa_id in (select privado.empresas_con('alertas', 'precios'))) with check (empresa_id in (select privado.empresas_con('alertas', 'precios')));
create policy "ver" on public.precios_historia for select to authenticated using (empresa_id in (select privado.empresas_con('alertas', 'precios')));

grant select, insert (empresa_id, nombre, minimo), update (nombre, minimo) on public.precios_productos to authenticated;
grant select on public.precios_vendedores, public.precios_historia to authenticated;
grant select, update (avisada) on public.precios_publicaciones to authenticated;

create trigger anotar after insert or update on public.precios_productos for each row execute function privado.anotar();

-- Cada precio distinto queda en la historia y vuelve a dejar la alerta sin avisar.
create function privado.seguir_precio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.precio <> old.precio then
    insert into public.precios_historia (empresa_id, publicacion_id, cuando, precio) values (new.empresa_id, new.id, clock_timestamp(), new.precio);
    if tg_op = 'UPDATE' then update public.precios_publicaciones set avisada = false, desde = now() where id = new.id; end if;
  end if;
  return null;
end $$;
create trigger seguir_precio after insert or update of precio on public.precios_publicaciones for each row execute function privado.seguir_precio();

-- La misma regla que esAlerta() en logica.ts. Respeta los permisos de quien consulta.
create view public.precios_alertas with (security_invoker = true) as
  select x.*, p.nombre as producto, p.minimo, round((x.precio - p.minimo) / p.minimo * 100, 2) as diferencia
  from public.precios_publicaciones x
  join public.precios_productos p on p.id = x.producto_id
  join public.empresas e on e.id = x.empresa_id
  where p.minimo > 0 and x.precio < p.minimo * (1 - e.tolerancia_precio / 100);
grant select on public.precios_alertas to authenticated;
