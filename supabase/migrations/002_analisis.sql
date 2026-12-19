-- Vistas para analizar. Cada quien ve solo lo suyo (security_invoker).
create or replace view public.v_movimientos with (security_invoker = true) as
  select r.user_id, r.id, (r.datos->>'date')::date as fecha, r.datos->>'type' as tipo, (r.datos->>'amount')::numeric as monto,
         r.datos->>'cat' as categoria, r.datos->>'area' as area, r.datos->>'note' as nota, r.datos->>'cuenta' as cuenta,
         r.datos->>'hora' as hora, coalesce(c.datos->>'n', 'Sin cuenta') as cuenta_nombre, nullif(r.datos->>'paga','') as paga_a,
         coalesce(r.datos->>'fijo','') in ('1','true') as es_fijo,
         case when coalesce(r.datos->>'fijo','') in ('1','true') then 'Fijo'
              when k.datos->>'clase' = 'nec' then 'Necesario' when k.datos->>'clase' = 'gus' then 'Gusto' when k.datos->>'clase' = 'fij' then 'Fijo'
              when r.datos->>'cat' in ('subs','deudas') then 'Fijo'
              when r.datos->>'cat' in ('comida','super','gasolina','taller','transporte','casa','servicios','salud') then 'Necesario'
              else 'Gusto' end as clase
  from public.registros r
  left join public.registros c on c.user_id = r.user_id and c.id = r.datos->>'cuenta' and not c.borrado
  left join public.registros k on k.user_id = r.user_id and k.id = 'cat-gasto-' || (r.datos->>'cat') and not k.borrado
  where r.tipo = 'mov' and not r.borrado;

create or replace view public.v_diario with (security_invoker = true) as
  select user_id, (datos->>'date')::date as fecha, nullif(datos->>'mood','')::int as animo, datos->>'text' as texto,
         jsonb_array_length(coalesce(datos->'audios','[]')) as audios, jsonb_array_length(coalesce(datos->'fotos','[]')) as fotos,
         nullif(datos->>'sueno','')::numeric as sueno
  from public.registros where tipo = 'diario' and not borrado;

create view public.v_dias with (security_invoker = true) as
  select user_id, (datos->>'date')::date as fecha, datos->>'tipo' as tipo_dia from public.registros where tipo = 'dia' and not borrado;
create view public.v_cuentas with (security_invoker = true) as
  select user_id, id, datos->>'n' as nombre, case when datos->>'tipo' = 'credito' then 'deuda' else datos->>'tipo' end as tipo,
         nullif(datos->>'saldo','')::numeric as saldo, nullif(datos->>'tasa','')::numeric as tasa_anual, nullif(datos->>'pago','')::numeric as pago_mensual
  from public.registros where tipo = 'cuenta' and not borrado;
create view public.v_gasolina with (security_invoker = true) as
  with c as (select user_id, id, (datos->>'date')::date as fecha, (datos->>'amount')::numeric as monto, nullif(datos->>'km','')::numeric as km,
                    nullif(datos->>'litros','')::numeric as l, nullif(datos->>'precioL','')::numeric as pl
             from public.registros where tipo = 'mov' and not borrado and datos->>'cat' = 'gasolina'),
       d as (select *, coalesce(l, monto / nullif(pl, 0)) as litros, km - lag(km) over (partition by user_id order by km) as recorridos from c)
  select user_id, id, fecha, monto, km, round(litros, 2) as litros, l is null as litros_calculados, recorridos,
         round(recorridos / nullif(litros, 0), 2) as km_por_litro, round(monto / nullif(recorridos, 0), 2) as costo_por_km from d;
create view public.v_proyectos with (security_invoker = true) as
  select user_id, id, datos->>'n' as proyecto, coalesce(datos->>'clase','vida') as clase, datos->>'status' as estado, nullif(datos->>'due','')::date as entrega,
         nullif(datos->>'cobro','')::numeric as por_cobrar, jsonb_array_length(coalesce(datos->'tasks','[]')) as pasos
  from public.registros where tipo = 'proyecto' and not borrado;
create view public.v_pasos with (security_invoker = true) as
  select r.user_id, r.id as proyecto_id, r.datos->>'n' as proyecto, t->>'id' as id, t->>'etapa' as etapa, t->>'t' as paso, coalesce(t->>'quien','yo') as quien,
         nullif(t->>'min','')::numeric as minutos, nullif(t->>'date','')::date as fecha_planeada, coalesce((t->>'done')::boolean, false) as hecho, nullif(t->>'hecho','')::date as fecha_hecho
  from public.registros r cross join lateral jsonb_array_elements(coalesce(r.datos->'tasks','[]')) t where r.tipo = 'proyecto' and not r.borrado;
create view public.v_tiempo with (security_invoker = true) as
  select t.user_id, t.id, (t.datos->>'date')::date as fecha, (t.datos->>'h')::numeric as horas, t.datos->>'proy' as proyecto_id, p.datos->>'n' as proyecto
  from public.registros t left join public.registros p on p.user_id = t.user_id and p.id = t.datos->>'proy' where t.tipo = 'tiempo' and not t.borrado;
create view public.v_personas with (security_invoker = true) as
  select user_id, id, datos->>'n' as persona, datos->>'circulo' as circulo from public.registros where tipo = 'persona' and not borrado;
create view public.v_encuentros with (security_invoker = true) as
  select e.user_id, e.id, (e.datos->>'date')::date as fecha, e.datos->>'tipo' as como, nullif(e.datos->>'min','')::numeric as minutos, c.value as persona_id, p.datos->>'n' as persona
  from public.registros e cross join lateral jsonb_array_elements_text(coalesce(e.datos->'con','[]')) c
  left join public.registros p on p.user_id = e.user_id and p.id = c.value where e.tipo = 'encuentro' and not e.borrado;
revoke all on public.v_dias, public.v_cuentas, public.v_gasolina, public.v_proyectos, public.v_pasos, public.v_tiempo, public.v_personas, public.v_encuentros from anon;
grant select on public.v_dias, public.v_cuentas, public.v_gasolina, public.v_proyectos, public.v_pasos, public.v_tiempo, public.v_personas, public.v_encuentros to authenticated;
