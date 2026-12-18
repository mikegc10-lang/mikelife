-- Todo lo que guarda la app vive en "registros": un renglón por cosa (gasto, tarjeta, día del diario…).
create table public.registros (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  tipo text not null,
  datos jsonb not null default '{}'::jsonb,
  borrado boolean not null default false,
  editado bigint not null,                      -- milisegundos, hora del teléfono
  recibido timestamptz not null default now(),  -- hora del servidor
  primary key (user_id, id)
);
create index registros_recibido on public.registros (user_id, recibido);
create index registros_tipo on public.registros (user_id, tipo) where not borrado;
alter table public.registros enable row level security;
create policy "ver lo mio" on public.registros for select to authenticated using (user_id = (select auth.uid()));
create policy "crear lo mio" on public.registros for insert to authenticated with check (user_id = (select auth.uid()));
create policy "editar lo mio" on public.registros for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.registros from anon;
grant select, insert, update on public.registros to authenticated;

-- Gana siempre la edición más nueva.
create function public.registros_gana_nuevo() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.editado < old.editado then return null; end if;
  new.recibido := clock_timestamp();
  return new;
end $$;
create trigger registros_gana_nuevo before insert or update on public.registros
  for each row execute function public.registros_gana_nuevo();

-- App personal: en cuanto hay una cuenta confirmada, no se admiten más.
create function public.una_sola_cuenta() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from auth.users where email_confirmed_at is not null) then
    raise exception 'Esta app ya tiene dueño';
  end if;
  return new;
end $$;
revoke execute on function public.una_sola_cuenta() from public, anon, authenticated;
create trigger una_sola_cuenta before insert on auth.users for each row execute function public.una_sola_cuenta();

-- Fotos y audios, privados, en una carpeta por persona.
insert into storage.buckets (id, name, public, file_size_limit) values ('archivos', 'archivos', false, 26214400);
create policy "archivos ver" on storage.objects for select to authenticated using (bucket_id = 'archivos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "archivos subir" on storage.objects for insert to authenticated with check (bucket_id = 'archivos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "archivos reemplazar" on storage.objects for update to authenticated using (bucket_id = 'archivos' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'archivos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "archivos borrar" on storage.objects for delete to authenticated using (bucket_id = 'archivos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Vistas para analizar con SQL.
create view public.v_movimientos with (security_invoker = true) as
  select user_id, id, (datos->>'date')::date as fecha, datos->>'type' as tipo, (datos->>'amount')::numeric as monto,
         datos->>'cat' as categoria, datos->>'area' as area, datos->>'note' as nota, datos->>'cuenta' as cuenta
  from public.registros where tipo = 'mov' and not borrado;
create view public.v_diario with (security_invoker = true) as
  select user_id, (datos->>'date')::date as fecha, nullif(datos->>'mood','')::int as animo, datos->>'text' as texto,
         jsonb_array_length(coalesce(datos->'audios','[]')) as audios, jsonb_array_length(coalesce(datos->'fotos','[]')) as fotos
  from public.registros where tipo = 'diario' and not borrado;
create view public.v_pendientes with (security_invoker = true) as
  select user_id, id, datos->>'n' as nombre, datos->>'area' as area, datos->>'tipo' as clase, nullif(datos->>'date','')::date as fecha,
         nullif(datos->>'amount','')::numeric as monto, datos->>'repeat' as repite, coalesce((datos->>'imp')::boolean,false) as importante,
         coalesce((datos->>'done')::boolean,false) as hecho
  from public.registros where tipo = 'pend' and not borrado;
revoke all on public.v_movimientos, public.v_diario, public.v_pendientes from anon;
grant select on public.v_movimientos, public.v_diario, public.v_pendientes to authenticated;
