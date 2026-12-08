-- =========================================================
--  ACTUALIZACIÓN: agregar las materias de 11th y 12th
--  (solo si ya habías creado la base de datos con la versión anterior)
--  Supabase → SQL Editor → New query → pega esto → Run
-- =========================================================
alter table public.unit_codes drop constraint if exists unit_codes_unit_check;
alter table public.unit_codes add constraint unit_codes_unit_check check (unit between 1 and 299);
alter table public.unlocks drop constraint if exists unlocks_unit_check;
alter table public.unlocks add constraint unlocks_unit_check check (unit between 1 and 299);
alter table public.results drop constraint if exists results_unit_check;
alter table public.results add constraint results_unit_check check (unit between 1 and 299);

-- Códigos iniciales para las unidades nuevas (cámbialos desde el Panel docente)
insert into public.unit_codes(unit, code)
select u, upper(substr(md5(random()::text), 1, 6))
from unnest(array[101,102,103,104,105,106,107,108, 201,202,203,204,205,206,207]) as u
on conflict do nothing;

select count(*) as unidades_con_codigo from public.unit_codes;
