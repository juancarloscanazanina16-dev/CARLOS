-- Ejecutar en Supabase SQL Editor. Los registros se aíslan por usuario autenticado.
create extension if not exists pgcrypto;
create table if not exists public.contractors (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id), name text not null, created_at timestamptz not null default now(), unique(owner_id,name)
);
create table if not exists public.personnel (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id), dni text not null, full_name text not null, contractor_id uuid references public.contractors(id) on delete set null,
 job_title text not null default '', phone text, emergency_phone text, emergency_name text, emergency_relation text,
 active boolean not null default true, created_at timestamptz not null default now(), unique(owner_id,dni),
 constraint dni_format check (dni ~ '^[0-9]{8,12}$'),
 constraint phone_format check (phone is null or phone ~ '^[0-9+() -]{6,20}$'),
 constraint emergency_phone_format check (emergency_phone is null or emergency_phone ~ '^[0-9+() -]{6,20}$')
);
create table if not exists public.trainings (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id), person_id uuid not null references public.personnel(id) on delete cascade,
 kind text not null check(kind in ('Inducción','Reinducción')), training_date date not null, topic text not null,
 instructor text not null default '', duration_minutes integer not null default 60 check(duration_minutes > 0),
 validity_until date, result text not null default 'Aprobado' check(result in ('Aprobado','Pendiente','Desaprobado')),
 notes text not null default '', created_at timestamptz not null default now()
);
create index if not exists idx_personnel_owner on public.personnel(owner_id);
create index if not exists idx_trainings_owner_date on public.trainings(owner_id,training_date);
create index if not exists idx_trainings_person on public.trainings(person_id);
-- Impedir referencias a registros pertenecientes a otro usuario, incluso con IDs conocidos.
create or replace function public.ssoma_check_personnel_contractor() returns trigger language plpgsql set search_path = public as $$
begin
 if new.contractor_id is not null and not exists(select 1 from public.contractors where id=new.contractor_id and owner_id=new.owner_id) then
 raise exception 'Contratista no autorizado'; end if;
 return new;
end $$;
create or replace function public.ssoma_check_training_person() returns trigger language plpgsql set search_path = public as $$
begin
 if not exists(select 1 from public.personnel where id=new.person_id and owner_id=new.owner_id) then
 raise exception 'Trabajador no autorizado'; end if;
 return new;
end $$;
drop trigger if exists personnel_contractor_owner on public.personnel;
create trigger personnel_contractor_owner before insert or update on public.personnel for each row execute function public.ssoma_check_personnel_contractor();
drop trigger if exists training_person_owner on public.trainings;
create trigger training_person_owner before insert or update on public.trainings for each row execute function public.ssoma_check_training_person();
alter table public.contractors enable row level security;
alter table public.personnel enable row level security;
alter table public.trainings enable row level security;
drop policy if exists contractors_own on public.contractors;
create policy contractors_own on public.contractors for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
drop policy if exists personnel_own on public.personnel;
create policy personnel_own on public.personnel for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
drop policy if exists trainings_own on public.trainings;
create policy trainings_own on public.trainings for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
revoke all on public.contractors,public.personnel,public.trainings from anon;
grant select,insert,update,delete on public.contractors,public.personnel,public.trainings to authenticated;