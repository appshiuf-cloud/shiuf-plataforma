-- SHIUF Mayorista: productos, stock, clientes y pedidos.
-- Los precios y el stock de un pedido los calcula la base. La pantalla solo dice qué y cuánto.

create type public.estado_pedido as enum ('nuevo', 'confirmado', 'preparado', 'entregado', 'cancelado');

create table public.productos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 160),
  sku text not null default '',
  -- Código de barras. Vacío = sin cargar.
  codigo text not null default '',
  marca text not null default '',
  rubro text not null default '',
  presentacion text not null default '',
  descripcion text not null default '',
  -- La primera es la portada.
  fotos text[] not null default '{}',
  precio numeric(14, 2) not null default 0 check (precio >= 0),
  moneda text not null default 'ARS' check (moneda in ('ARS', 'USD')),
  precio_publico numeric(14, 2) not null default 0 check (precio_publico >= 0),
  -- null = no se controla. Solo cambia con las funciones de abajo, que dejan su movimiento.
  stock integer default 0 check (stock >= 0),
  aviso_stock integer not null default 5 check (aviso_stock >= 0),
  canales text[] not null default '{mayorista}' check (canales <@ array['mayorista', 'web', 'ml']),
  destacado boolean not null default false,
  nuevo boolean not null default true,
  peso integer not null default 0 check (peso >= 0),
  largo numeric(7, 1) not null default 0 check (largo >= 0),
  ancho numeric(7, 1) not null default 0 check (ancho >= 0),
  alto numeric(7, 1) not null default 0 check (alto >= 0),
  -- Los productos con historia no se borran: se archivan.
  archivado boolean not null default false,
  creado timestamptz not null default now(),
  -- Deja que otras tablas exijan "de esta misma empresa".
  unique (empresa_id, id)
);
create unique index productos_codigo on public.productos (empresa_id, codigo) where codigo <> '' and not archivado;
create unique index productos_sku on public.productos (empresa_id, sku) where sku <> '' and not archivado;

-- El costo va aparte porque no lo ve todo el equipo.
create table public.costos (
  producto_id uuid primary key,
  empresa_id uuid not null,
  costo numeric(14, 2) not null check (costo >= 0),
  foreign key (empresa_id, producto_id) references public.productos (empresa_id, id) on delete cascade
);
create index on public.costos (empresa_id, producto_id);

create table public.movimientos (
  id bigint generated always as identity primary key,
  empresa_id uuid not null,
  producto_id uuid not null,
  cuando timestamptz not null default now(),
  usuario_id uuid,
  motivo text not null,
  cambio integer not null,
  queda integer not null,
  foreign key (empresa_id, producto_id) references public.productos (empresa_id, id) on delete cascade
);
create index on public.movimientos (empresa_id, producto_id, cuando desc);

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas on delete cascade,
  -- Quién compra. Vacío hasta que entra por primera vez con ese mail.
  usuario_id uuid references auth.users on delete set null,
  nombre text not null check (length(trim(nombre)) between 1 and 160),
  contacto text not null default '',
  mail text not null default '' check (mail = lower(trim(mail))),
  telefono text not null default '',
  cuit text not null default '',
  direccion text not null default '',
  localidad text not null default '',
  descuento numeric(5, 2) not null default 0 check (descuento between 0 and 100),
  aprobado boolean not null default false,
  -- Nota interna: el cliente no la ve.
  nota text not null default '',
  creado timestamptz not null default now(),
  unique (empresa_id, id)
);
create unique index clientes_mail on public.clientes (empresa_id, mail) where mail <> '';
create unique index clientes_usuario on public.clientes (usuario_id, empresa_id) where usuario_id is not null;

create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas on delete cascade,
  -- Correlativo dentro de cada empresa.
  numero integer not null,
  cliente_id uuid not null,
  creado timestamptz not null default now(),
  estado public.estado_pedido not null default 'nuevo',
  pagado boolean not null default false,
  entrega text not null default '',
  descuento numeric(5, 2) not null default 0 check (descuento between 0 and 100),
  envio numeric(14, 2) not null default 0 check (envio >= 0),
  seguimiento text not null default '',
  factura text not null default '',
  nota text not null default '',
  -- La manda la pantalla al confirmar. Si el pedido llega dos veces, se guarda una.
  clave uuid not null,
  unique (empresa_id, id),
  unique (empresa_id, numero),
  unique (empresa_id, clave),
  foreign key (empresa_id, cliente_id) references public.clientes (empresa_id, id)
);
create index on public.pedidos (empresa_id, creado desc);
create index on public.pedidos (empresa_id, cliente_id);

create table public.renglones (
  empresa_id uuid not null,
  pedido_id uuid not null,
  producto_id uuid not null,
  -- Copia del momento de la compra: un cambio de lista no toca pedidos viejos.
  nombre text not null,
  precio numeric(14, 2) not null check (precio >= 0),
  cantidad integer not null check (cantidad between 1 and 99999),
  -- Cuántas ya se controlaron con el escáner.
  controlado integer not null default 0,
  -- Si al pedirlo se descontó stock. Es lo que se devuelve al cancelar.
  descontado boolean not null,
  check (controlado between 0 and cantidad),
  primary key (pedido_id, producto_id),
  foreign key (empresa_id, pedido_id) references public.pedidos (empresa_id, id) on delete cascade,
  foreign key (empresa_id, producto_id) references public.productos (empresa_id, id)
);
create index on public.renglones (empresa_id, producto_id);

create table public.historial (
  id bigint generated always as identity primary key,
  empresa_id uuid not null,
  pedido_id uuid not null,
  cuando timestamptz not null default now(),
  usuario_id uuid,
  texto text not null,
  foreign key (empresa_id, pedido_id) references public.pedidos (empresa_id, id) on delete cascade
);
create index on public.historial (empresa_id, pedido_id, cuando);

create table privado.contadores (
  empresa_id uuid primary key references public.empresas on delete cascade,
  ultimo integer not null default 1000
);

-- Permisos ------------------------------------------------------------------

alter table public.productos enable row level security;
alter table public.costos enable row level security;
alter table public.movimientos enable row level security;
alter table public.clientes enable row level security;
alter table public.pedidos enable row level security;
alter table public.renglones enable row level security;
alter table public.historial enable row level security;
alter table privado.contadores enable row level security;

create policy "ver" on public.productos for select to authenticated
  using (empresa_id in (select privado.mis_empresas('mayorista')));
create policy "cargar" on public.productos for insert to authenticated
  with check (empresa_id in (select privado.empresas_con('productos', 'mayorista')));
create policy "cambiar" on public.productos for update to authenticated
  using (empresa_id in (select privado.empresas_con('productos', 'mayorista')))
  with check (empresa_id in (select privado.empresas_con('productos', 'mayorista')));
create policy "borrar" on public.productos for delete to authenticated
  using (empresa_id in (select privado.empresas_con('productos', 'mayorista')));
grant select, delete on public.productos to authenticated;
grant
  insert (empresa_id, nombre, sku, codigo, marca, rubro, presentacion, descripcion, fotos, precio, moneda, precio_publico, aviso_stock, canales, destacado, nuevo, peso, largo, ancho, alto),
  update (nombre, sku, codigo, marca, rubro, presentacion, descripcion, fotos, precio, moneda, precio_publico, aviso_stock, canales, destacado, nuevo, peso, largo, ancho, alto, archivado)
  on public.productos to authenticated;

create policy "manejar" on public.costos for all to authenticated
  using (empresa_id in (select privado.empresas_con('productos', 'mayorista')))
  with check (empresa_id in (select privado.empresas_con('productos', 'mayorista')));
grant select, insert, update, delete on public.costos to authenticated;

create policy "ver" on public.movimientos for select to authenticated
  using (empresa_id in (select privado.mis_empresas('mayorista')));
grant select on public.movimientos to authenticated;

create policy "ver" on public.clientes for select to authenticated
  using (empresa_id in (select privado.mis_empresas('mayorista')));
create policy "cargar" on public.clientes for insert to authenticated
  with check (empresa_id in (select privado.empresas_con('clientes', 'mayorista')));
create policy "cambiar" on public.clientes for update to authenticated
  using (empresa_id in (select privado.empresas_con('clientes', 'mayorista')))
  with check (empresa_id in (select privado.empresas_con('clientes', 'mayorista')));
grant select on public.clientes to authenticated;
grant
  insert (empresa_id, nombre, contacto, mail, telefono, cuit, direccion, localidad, descuento, aprobado, nota),
  update (nombre, contacto, mail, telefono, cuit, direccion, localidad, descuento, aprobado, nota)
  on public.clientes to authenticated;

-- El que compra ve sus pedidos; el equipo, todos los de su empresa.
create function privado.mis_pedidos_de_cliente() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.pedidos p join public.clientes c on c.id = p.cliente_id
  where c.usuario_id = (select auth.uid())
$$;
grant execute on function privado.mis_pedidos_de_cliente() to authenticated;

create policy "equipo" on public.pedidos for select to authenticated
  using (empresa_id in (select privado.mis_empresas('mayorista')));
create policy "cambiar" on public.pedidos for update to authenticated
  using (empresa_id in (select privado.empresas_con('pedidos', 'mayorista')))
  with check (empresa_id in (select privado.empresas_con('pedidos', 'mayorista')));
create policy "cliente" on public.pedidos for select to authenticated
  using (id in (select privado.mis_pedidos_de_cliente()));
grant select, update (pagado, entrega, envio, seguimiento, factura, nota) on public.pedidos to authenticated;

create policy "equipo" on public.renglones for select to authenticated
  using (empresa_id in (select privado.mis_empresas('mayorista')));
create policy "cliente" on public.renglones for select to authenticated
  using (pedido_id in (select privado.mis_pedidos_de_cliente()));
grant select on public.renglones to authenticated;

create policy "equipo" on public.historial for select to authenticated
  using (empresa_id in (select privado.mis_empresas('mayorista')));
create policy "cliente" on public.historial for select to authenticated
  using (pedido_id in (select privado.mis_pedidos_de_cliente()));
grant select on public.historial to authenticated;

create trigger anotar after insert or update or delete on public.costos for each row execute function privado.anotar();
create trigger anotar after insert or update or delete on public.clientes for each row execute function privado.anotar();
create trigger anotar after insert or delete on public.productos for each row execute function privado.anotar();
-- El stock tiene su propio historial en movimientos.
create trigger anotar_cambio after update of nombre, sku, codigo, precio, moneda, precio_publico, canales, archivado on public.productos
  for each row execute function privado.anotar();

-- Si cambia el mail del cliente, la cuenta anterior deja de entrar.
create function privado.soltar_cliente() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.mail <> old.mail then new.usuario_id := null; end if;
  return new;
end $$;
create trigger soltar_cliente before update of mail on public.clientes for each row execute function privado.soltar_cliente();

-- Funciones -----------------------------------------------------------------

-- Precio en pesos. La misma cuenta que enPesos() en logica.ts.
create function privado.en_pesos(precio numeric, moneda text, dolar numeric) returns numeric
language sql immutable set search_path = '' as $$
  select case when moneda = 'USD' then round(precio * dolar) else precio end
$$;

-- Total del pedido. La misma cuenta que totales() en logica.ts.
create function public.total_pedido(pedido uuid) returns numeric
language sql stable set search_path = '' as $$
  select s.subtotal - round(s.subtotal * p.descuento / 100) + p.envio
  from public.pedidos p,
    lateral (select coalesce(sum(r.precio * r.cantidad), 0) as subtotal from public.renglones r where r.pedido_id = p.id) s
  where p.id = pedido
$$;

-- Deja el stock en una cantidad exacta. null = no controlar más ese producto.
create function public.poner_stock(producto uuid, cantidad integer, motivo text default 'Cambio a mano') returns void
language plpgsql security definer set search_path = '' as $$
declare antes public.productos;
begin
  select * into antes from public.productos where id = producto for update;
  perform privado.exigir(antes.empresa_id, 'productos', 'mayorista');
  update public.productos set stock = cantidad where id = producto;
  if cantidad is not null and cantidad is distinct from antes.stock then
    insert into public.movimientos (empresa_id, producto_id, usuario_id, motivo, cambio, queda)
    values (antes.empresa_id, producto, (select auth.uid()), motivo, cantidad - coalesce(antes.stock, 0), cantidad);
  end if;
end $$;

-- Pone los renglones de un pedido: precio de hoy, stock descontado y su movimiento.
-- `previos` son los renglones que el pedido ya tenía: esos conservan su nombre y su precio.
create function privado.poner_renglones(pedido public.pedidos, pedidos_nuevos jsonb, motivo text, previos public.renglones[] default '{}') returns void
language plpgsql set search_path = '' as $$
declare
  r record;
  p public.productos;
  previo public.renglones;
  dolar numeric;
begin
  if jsonb_typeof(pedidos_nuevos) is distinct from 'array' or jsonb_array_length(pedidos_nuevos) not between 1 and 500 then
    raise exception 'El pedido no tiene productos.' using errcode = '22023';
  end if;
  select e.dolar into dolar from public.empresas e where e.id = pedido.empresa_id;
  -- Siempre en el mismo orden, para que dos pedidos a la vez no se traben entre sí.
  for r in
    select x.producto_id, sum(x.cantidad)::integer as cantidad
    from jsonb_to_recordset(pedidos_nuevos) as x(producto_id uuid, cantidad integer)
    group by x.producto_id order by x.producto_id
  loop
    select * into p from public.productos where id = r.producto_id and empresa_id = pedido.empresa_id for update;
    if not found then
      raise exception 'Uno de los productos ya no está en la lista.' using errcode = '22023';
    end if;
    select * into previo from unnest(previos) x where x.producto_id = p.id;
    if previo.producto_id is null and (p.archivado or p.precio <= 0 or not 'mayorista' = any (p.canales)) then
      raise exception 'Uno de los productos ya no está en la lista.' using errcode = '22023';
    end if;
    if r.cantidad is null or r.cantidad < 1 then
      raise exception 'La cantidad de % no es válida.', p.nombre using errcode = '22023';
    end if;
    if previo.producto_id is null and p.moneda = 'USD' and dolar <= 0 then
      raise exception 'Falta cargar la cotización del dólar.' using errcode = '22023';
    end if;
    if p.stock is not null then
      if p.stock < r.cantidad then
        raise exception 'De % quedan %.', p.nombre, p.stock using errcode = '23514';
      end if;
      update public.productos set stock = stock - r.cantidad where id = p.id;
      insert into public.movimientos (empresa_id, producto_id, usuario_id, motivo, cambio, queda)
      values (p.empresa_id, p.id, (select auth.uid()), motivo, -r.cantidad, p.stock - r.cantidad);
    end if;
    insert into public.renglones (empresa_id, pedido_id, producto_id, nombre, precio, cantidad, descontado)
    values (p.empresa_id, pedido.id, p.id, coalesce(previo.nombre, p.nombre),
      coalesce(previo.precio, privado.en_pesos(p.precio, p.moneda, dolar)), r.cantidad, p.stock is not null);
  end loop;
end $$;

-- Devuelve al stock lo que el pedido había descontado.
create function privado.devolver_stock(pedido public.pedidos, motivo text) returns void
language plpgsql set search_path = '' as $$
declare r record; queda integer;
begin
  for r in select * from public.renglones where pedido_id = pedido.id and descontado order by producto_id loop
    update public.productos set stock = stock + r.cantidad where id = r.producto_id and stock is not null returning stock into queda;
    if found then
      insert into public.movimientos (empresa_id, producto_id, usuario_id, motivo, cambio, queda)
      values (r.empresa_id, r.producto_id, (select auth.uid()), motivo, r.cantidad, queda);
    end if;
  end loop;
end $$;

-- Lo usan el equipo y el cliente desde la tienda. renglones: [{"producto_id": "…", "cantidad": 2}]
create function public.crear_pedido(empresa uuid, cliente uuid, renglones jsonb, clave uuid, entrega text default '', nota text default '') returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  c public.clientes;
  nuevo public.pedidos;
  del_equipo boolean := exists (select 1 from privado.empresas_con('pedidos', 'mayorista') x where x = empresa);
  minimo numeric;
begin
  select * into c from public.clientes x where x.id = cliente and x.empresa_id = empresa;
  if not found or not (del_equipo or c.usuario_id is not distinct from (select auth.uid()) and (select auth.uid()) is not null) then
    raise exception 'No tenés permiso para hacer esto.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.empresas e where e.id = empresa and 'mayorista' = any (e.modulos)) then
    raise exception 'La tienda no está activa.' using errcode = '42501';
  end if;
  if not c.aprobado then
    raise exception 'El cliente todavía no está aprobado.' using errcode = '42501';
  end if;

  -- Reserva el número y deja en fila a los pedidos de la misma empresa.
  insert into privado.contadores as k (empresa_id, ultimo) values (empresa, 1001)
    on conflict (empresa_id) do update set ultimo = k.ultimo + 1;
  select * into nuevo from public.pedidos p where p.empresa_id = empresa and p.clave = crear_pedido.clave;
  if found then
    update privado.contadores set ultimo = ultimo - 1 where empresa_id = empresa;
    if nuevo.cliente_id <> cliente then
      raise exception 'No tenés permiso para hacer esto.' using errcode = '42501';
    end if;
    return nuevo.id;
  end if;

  insert into public.pedidos (empresa_id, numero, cliente_id, entrega, descuento, nota, clave)
  select empresa, k.ultimo, cliente, crear_pedido.entrega, c.descuento, crear_pedido.nota, crear_pedido.clave
  from privado.contadores k where k.empresa_id = empresa
  returning * into nuevo;
  perform privado.poner_renglones(nuevo, renglones, 'Pedido ' || nuevo.numero);

  -- La compra mínima se mide con lo que paga el cliente. El equipo puede cargar uno menor.
  select e.compra_minima into minimo from public.empresas e where e.id = empresa;
  if not del_equipo and public.total_pedido(nuevo.id) < minimo then
    raise exception 'El pedido no llega a la compra mínima.' using errcode = '23514';
  end if;

  insert into public.historial (empresa_id, pedido_id, usuario_id, texto)
  values (empresa, nuevo.id, (select auth.uid()), case when del_equipo then 'Cargado por el equipo' else 'Entró por la tienda' end);
  return nuevo.id;
end $$;

-- Avanza un paso o cancela. Cancelar devuelve el stock, una sola vez.
create function public.mover_pedido(pedido uuid, estado public.estado_pedido) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.pedidos;
begin
  select * into p from public.pedidos where id = pedido for update;
  perform privado.exigir(p.empresa_id, 'pedidos', 'mayorista');
  if p.estado = mover_pedido.estado then return; end if;
  if not ((p.estado, mover_pedido.estado) in (('nuevo', 'confirmado'), ('confirmado', 'preparado'), ('preparado', 'entregado'))
      or mover_pedido.estado = 'cancelado' and p.estado <> 'entregado') then
    raise exception 'El pedido no puede pasar de % a %.', p.estado, mover_pedido.estado using errcode = '22023';
  end if;
  if mover_pedido.estado = 'cancelado' then
    perform privado.devolver_stock(p, 'Cancelado ' || p.numero);
  end if;
  update public.pedidos set estado = mover_pedido.estado where id = pedido;
  insert into public.historial (empresa_id, pedido_id, usuario_id, texto)
  values (p.empresa_id, pedido, (select auth.uid()), initcap(mover_pedido.estado::text));
end $$;

-- Cambia lo pedido y acomoda el stock. Lo que ya estaba conserva su precio; lo que se suma va al de hoy.
create function public.editar_pedido(pedido uuid, renglones jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.pedidos; previos public.renglones[];
begin
  select * into p from public.pedidos where id = pedido for update;
  perform privado.exigir(p.empresa_id, 'pedidos', 'mayorista');
  if p.estado not in ('nuevo', 'confirmado') or p.factura <> '' then
    raise exception 'Este pedido ya no se puede cambiar.' using errcode = '22023';
  end if;
  perform privado.devolver_stock(p, 'Pedido ' || p.numero || ' editado');
  select coalesce(array_agg(r), '{}') into previos from public.renglones r where r.pedido_id = pedido;
  delete from public.renglones r where r.pedido_id = pedido;
  perform privado.poner_renglones(p, editar_pedido.renglones, 'Pedido ' || p.numero || ' editado', previos);
  insert into public.historial (empresa_id, pedido_id, usuario_id, texto) values (p.empresa_id, pedido, (select auth.uid()), 'Cambió lo pedido');
end $$;

-- Suma una lectura del escáner: 'bien', 'sobra' o 'ajeno'.
create function public.controlar_pedido(pedido uuid, producto uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare empresa uuid;
begin
  select empresa_id into empresa from public.pedidos where id = pedido;
  perform privado.exigir(empresa, 'pedidos', 'mayorista');
  update public.renglones set controlado = controlado + 1 where pedido_id = pedido and producto_id = producto and controlado < cantidad;
  if found then return 'bien'; end if;
  return case when exists (select 1 from public.renglones where pedido_id = pedido and producto_id = producto) then 'sobra' else 'ajeno' end;
end $$;

-- Tienda --------------------------------------------------------------------

-- Lo único que se ve sin entrar: el nombre y el color.
create function public.tienda(direccion text) returns table (id uuid, nombre text, color text)
language sql stable security definer set search_path = '' as $$
  select e.id, e.nombre, e.color from public.empresas e where e.direccion = tienda.direccion and 'mayorista' = any (e.modulos)
$$;

-- La lista de quien compra: su precio en pesos y lo que hay. Nunca costos, ni la nota interna, ni otras listas.
create function public.mi_lista(empresa uuid)
returns table (id uuid, nombre text, codigo text, marca text, rubro text, presentacion text, descripcion text, fotos text[], precio numeric, stock integer, destacado boolean, nuevo boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nombre, p.codigo, p.marca, p.rubro, p.presentacion, p.descripcion, p.fotos,
    privado.en_pesos(p.precio, p.moneda, e.dolar), p.stock, p.destacado, p.nuevo
  from public.productos p
  join public.empresas e on e.id = p.empresa_id and 'mayorista' = any (e.modulos)
  join public.clientes c on c.empresa_id = e.id and c.usuario_id = (select auth.uid()) and c.aprobado
  where e.id = empresa and not p.archivado and 'mayorista' = any (p.canales) and p.precio > 0
    and (p.moneda = 'ARS' or e.dolar > 0)
  order by p.destacado desc, p.nombre
$$;

-- Los datos de quien compra y las reglas de la tienda.
create function public.mi_ficha(empresa uuid)
returns table (id uuid, nombre text, aprobado boolean, descuento numeric, compra_minima numeric, entregas text[], pagos text[], iva_incluido boolean)
language sql stable security definer set search_path = '' as $$
  select c.id, c.nombre, c.aprobado, c.descuento, e.compra_minima, e.entregas, e.pagos, e.iva_incluido
  from public.clientes c join public.empresas e on e.id = c.empresa_id and 'mayorista' = any (e.modulos)
  where e.id = empresa and c.usuario_id = (select auth.uid())
$$;

-- Primer ingreso: une la cuenta con las empresas que ya tenían cargado ese mail, si está comprobado.
create function public.tomar_accesos() returns void
language plpgsql security definer set search_path = '' as $$
declare u record;
begin
  select id, lower(email) as mail into u from auth.users where id = (select auth.uid()) and email_confirmed_at is not null;
  if not found or coalesce(u.mail, '') = '' then return; end if;
  update public.miembros m set usuario_id = u.id where m.usuario_id is null and m.mail = u.mail;
  update public.clientes c set usuario_id = u.id where c.usuario_id is null and c.mail = u.mail;
end $$;

grant execute on function public.tienda(text) to anon, authenticated;
grant execute on function
  public.total_pedido(uuid), public.poner_stock(uuid, integer, text), public.crear_pedido(uuid, uuid, jsonb, uuid, text, text),
  public.mover_pedido(uuid, public.estado_pedido), public.editar_pedido(uuid, jsonb), public.controlar_pedido(uuid, uuid),
  public.mi_lista(uuid), public.mi_ficha(uuid), public.tomar_accesos()
  to authenticated;
