-- =========================================================
--  ÁLGEBRA INTERACTIVA — Base de datos (Supabase / PostgreSQL)
--  Cómo usarlo: Supabase → SQL Editor → New query → pega TODO
--  este archivo → Run.
--  ⚠️ ANTES de ejecutarlo, cambia el correo del docente (línea marcada).
-- =========================================================

-- ---------- Docentes autorizados ----------
create table if not exists public.teachers (email text primary key);

-- ⚠️ CAMBIA ESTE CORREO POR EL TUYO (el que usarás para registrarte en la plataforma)
insert into public.teachers(email) values ('tu-correo@ejemplo.com') on conflict do nothing;

-- ---------- Perfiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  group_name text not null default '',
  email text,
  role text not null default 'student' check (role in ('student', 'teacher')),
  created_at timestamptz not null default now()
);

create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher');
$$;

-- Crea el perfil automáticamente cuando alguien se registra
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, group_name, email, role)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120),
    left(coalesce(new.raw_user_meta_data->>'group_name', ''), 30),
    new.email,
    case when exists (select 1 from public.teachers t where lower(t.email) = lower(new.email)) then 'teacher' else 'student' end
  );
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Códigos de unidad ----------
create table if not exists public.unit_codes (
  unit int primary key check (unit between 1 and 7),
  code text not null,
  updated_at timestamptz not null default now()
);
-- Códigos iniciales (cámbialos desde el Panel docente)
insert into public.unit_codes(unit, code) values
  (1, upper(substr(md5(random()::text), 1, 6))), (2, upper(substr(md5(random()::text), 1, 6))),
  (3, upper(substr(md5(random()::text), 1, 6))), (4, upper(substr(md5(random()::text), 1, 6))),
  (5, upper(substr(md5(random()::text), 1, 6))), (6, upper(substr(md5(random()::text), 1, 6))),
  (7, upper(substr(md5(random()::text), 1, 6)))
on conflict do nothing;

-- ---------- Unidades desbloqueadas por alumno ----------
create table if not exists public.unlocks (
  student_id uuid not null references public.profiles(id) on delete cascade,
  unit int not null check (unit between 1 and 7),
  unlocked_at timestamptz not null default now(),
  primary key (student_id, unit)
);

-- ---------- Resultados de evaluaciones ----------
create table if not exists public.results (
  id bigint generated always as identity primary key,
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  unit int not null check (unit between 1 and 7),
  score int not null,
  total int not null,
  percent numeric not null,
  seconds int not null,          -- tiempo que tardó en contestar la evaluación
  study_seconds int,             -- tiempo de estudio dentro de la unidad
  detail jsonb,
  created_at timestamptz not null default now()
);
create index if not exists results_student_idx on public.results(student_id, unit);

-- ---------- Códigos de captura (un solo uso) ----------
create table if not exists public.screenshot_codes (
  code text primary key,
  seconds int not null default 60 check (seconds between 10 and 600),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  used_by uuid references public.profiles(id) on delete set null,
  used_at timestamptz
);

-- ---------- Registro de actividad ----------
create table if not exists public.events (
  id bigint generated always as identity primary key,
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  type text not null,
  unit int,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists events_student_idx on public.events(student_id, created_at desc);

-- =========================================================
--  SEGURIDAD (Row Level Security)
-- =========================================================
alter table public.teachers enable row level security;
alter table public.profiles enable row level security;
alter table public.unit_codes enable row level security;
alter table public.unlocks enable row level security;
alter table public.results enable row level security;
alter table public.screenshot_codes enable row level security;
alter table public.events enable row level security;

-- Perfiles: cada quien ve el suyo; el docente ve todos
drop policy if exists "perfiles: ver" on public.profiles;
create policy "perfiles: ver" on public.profiles for select using (id = auth.uid() or public.is_teacher());

-- Códigos de unidad: SOLO el docente
drop policy if exists "codigos: docente" on public.unit_codes;
create policy "codigos: docente" on public.unit_codes for all using (public.is_teacher()) with check (public.is_teacher());

-- Desbloqueos: el alumno ve los suyos; el docente administra todos
drop policy if exists "desbloqueos: ver" on public.unlocks;
create policy "desbloqueos: ver" on public.unlocks for select using (student_id = auth.uid() or public.is_teacher());
drop policy if exists "desbloqueos: docente" on public.unlocks;
create policy "desbloqueos: docente" on public.unlocks for all using (public.is_teacher()) with check (public.is_teacher());

-- Resultados: el alumno guarda los suyos (solo de unidades desbloqueadas) y los ve; el docente ve y borra
drop policy if exists "resultados: guardar" on public.results;
create policy "resultados: guardar" on public.results for insert with check (
  student_id = auth.uid()
  and exists (select 1 from public.unlocks u where u.student_id = auth.uid() and u.unit = results.unit)
);
drop policy if exists "resultados: ver" on public.results;
create policy "resultados: ver" on public.results for select using (student_id = auth.uid() or public.is_teacher());
drop policy if exists "resultados: borrar" on public.results;
create policy "resultados: borrar" on public.results for delete using (public.is_teacher());

-- Códigos de captura: SOLO el docente (los alumnos los canjean con la función de abajo)
drop policy if exists "capturas: docente" on public.screenshot_codes;
create policy "capturas: docente" on public.screenshot_codes for all using (public.is_teacher()) with check (public.is_teacher());

-- Eventos: el alumno solo puede registrar los suyos; el docente los ve
drop policy if exists "eventos: registrar" on public.events;
create policy "eventos: registrar" on public.events for insert with check (student_id = auth.uid());
drop policy if exists "eventos: ver" on public.events;
create policy "eventos: ver" on public.events for select using (public.is_teacher());

-- =========================================================
--  FUNCIONES QUE USAN LOS ALUMNOS
-- =========================================================

-- Desbloquear una unidad con su código (el alumno nunca puede leer los códigos)
create or replace function public.redeem_unit_code(p_unit int, p_code text) returns boolean
language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  if auth.uid() is null then return false; end if;
  select exists (select 1 from public.unit_codes where unit = p_unit and upper(code) = upper(trim(p_code))) into ok;
  if ok then
    insert into public.unlocks(student_id, unit) values (auth.uid(), p_unit) on conflict do nothing;
  else
    insert into public.events(student_id, type, unit, detail) values (auth.uid(), 'codigo_incorrecto', p_unit, left(p_code, 40));
  end if;
  return ok;
end; $$;

-- Canjear un código de captura: funciona UNA sola vez. Devuelve los segundos de permiso (0 = inválido)
create or replace function public.redeem_screenshot_code(p_code text) returns int
language plpgsql security definer set search_path = public as $$
declare s int;
begin
  if auth.uid() is null then return 0; end if;
  update public.screenshot_codes
     set used_by = auth.uid(), used_at = now()
   where code = upper(trim(p_code)) and used_by is null and (expires_at is null or expires_at > now())
  returning seconds into s;
  if s is null then
    insert into public.events(student_id, type, detail) values (auth.uid(), 'captura_codigo_invalido', left(p_code, 40));
    return 0;
  end if;
  insert into public.events(student_id, type, detail) values (auth.uid(), 'captura_autorizada', upper(trim(p_code)));
  return s;
end; $$;

revoke all on function public.redeem_unit_code(int, text) from public, anon;
revoke all on function public.redeem_screenshot_code(text) from public, anon;
grant execute on function public.redeem_unit_code(int, text) to authenticated;
grant execute on function public.redeem_screenshot_code(text) to authenticated;


-- =========================================================
--  PERMISOS DE ACCESO (necesarios en proyectos nuevos de Supabase)
--  Las reglas de seguridad (RLS) de arriba siguen decidiendo qué ve cada quien.
-- =========================================================
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.unit_codes, public.unlocks, public.screenshot_codes to authenticated;
grant select, insert, delete on public.results to authenticated;
grant select, insert on public.events to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_teacher() to authenticated;

-- =========================================================
--  SI YA TE REGISTRASTE ANTES de poner tu correo en "teachers",
--  ejecuta esta línea (con tu correo) para volverte docente:
-- update public.profiles set role = 'teacher' where lower(email) = lower('tu-correo@ejemplo.com');
-- =========================================================
