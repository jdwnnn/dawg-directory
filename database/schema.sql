-- DawgDirectory production schema for Supabase/PostgreSQL.
-- Run this in the Supabase SQL editor before running ingestion scripts.

create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";
create extension if not exists "unaccent";

do $$ begin
  create type verification_status as enum ('verified', 'needs_review', 'archived');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type source_type as enum ('official_directory', 'department_page', 'manual_admin', 'imported_file');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type import_status as enum ('running', 'completed', 'failed');
exception when duplicate_object then null;
end $$;

create table if not exists data_sources (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  source_url text not null unique,
  source_type source_type not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists import_batches (
  id uuid primary key default uuid_generate_v4(),
  source_id uuid not null references data_sources(id) on delete cascade,
  label text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  status import_status not null default 'running',
  records_found integer not null default 0,
  records_imported integer not null default 0,
  records_flagged integer not null default 0,
  error_message text,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists departments (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  short_name text,
  description text not null default '',
  overview text,
  location text not null default '',
  phone text,
  email text,
  website_url text,
  image_url text,
  color text,
  icon text,
  is_featured boolean not null default false,
  sort_order integer not null default 99,
  source_id uuid references data_sources(id) on delete set null,
  source_url text,
  import_batch_id uuid references import_batches(id) on delete set null,
  last_verified_at timestamptz,
  confidence_score numeric(4,3) not null default 0.75 check (confidence_score >= 0 and confidence_score <= 1),
  verification_status verification_status not null default 'needs_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists staff (
  id uuid primary key default uuid_generate_v4(),
  first_name text not null,
  last_name text not null,
  full_name text not null generated always as (trim(first_name || ' ' || last_name)) stored,
  title text not null default '',
  department_id uuid references departments(id) on delete set null,
  email text,
  phone text,
  office_location text,
  office_hours text,
  bio text,
  image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 99,
  source_id uuid references data_sources(id) on delete set null,
  source_url text,
  import_batch_id uuid references import_batches(id) on delete set null,
  external_key text unique,
  last_verified_at timestamptz,
  confidence_score numeric(4,3) not null default 0.75 check (confidence_score >= 0 and confidence_score <= 1),
  verification_status verification_status not null default 'needs_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tags (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  category text not null default 'general',
  description text,
  color text,
  icon text,
  created_at timestamptz not null default now()
);

create table if not exists staff_tags (
  staff_id uuid not null references staff(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (staff_id, tag_id)
);

create table if not exists services (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text not null default '',
  department_id uuid references departments(id) on delete cascade,
  tags text[],
  source_id uuid references data_sources(id) on delete set null,
  source_url text,
  import_batch_id uuid references import_batches(id) on delete set null,
  last_verified_at timestamptz,
  confidence_score numeric(4,3) not null default 0.75 check (confidence_score >= 0 and confidence_score <= 1),
  verification_status verification_status not null default 'needs_review',
  created_at timestamptz not null default now()
);

create table if not exists admin_roles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  role text not null check (role in ('admin', 'super_admin')) default 'admin',
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists search_logs (
  id uuid primary key default uuid_generate_v4(),
  query text not null,
  results_count integer not null default 0,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists departments_slug_idx on departments(slug);
create index if not exists departments_verified_idx on departments(verification_status);
create index if not exists departments_name_trgm on departments using gin(name gin_trgm_ops);
create index if not exists staff_department_idx on staff(department_id);
create index if not exists staff_active_verified_idx on staff(is_active, verification_status);
create index if not exists staff_email_idx on staff(lower(email));
create index if not exists staff_external_key_idx on staff(external_key);
create index if not exists staff_full_name_trgm on staff using gin(full_name gin_trgm_ops);
create index if not exists staff_title_trgm on staff using gin(title gin_trgm_ops);
create index if not exists tags_slug_idx on tags(slug);
create index if not exists staff_tags_tag_idx on staff_tags(tag_id);
create index if not exists services_name_trgm on services using gin(name gin_trgm_ops);
create index if not exists search_logs_created_idx on search_logs(created_at desc);

alter table staff add column if not exists search_vector tsvector;
alter table departments add column if not exists search_vector tsvector;
alter table services add column if not exists search_vector tsvector;

create or replace function staff_search_update() returns trigger as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.full_name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.title, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.bio, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(new.office_location, '')), 'D');
  return new;
end;
$$ language plpgsql;

create or replace function department_search_update() returns trigger as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.short_name, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.description, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(new.overview, '')), 'D');
  return new;
end;
$$ language plpgsql;

create or replace function service_search_update() returns trigger as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.description, '')), 'B');
  return new;
end;
$$ language plpgsql;

drop trigger if exists staff_search_update_trigger on staff;
create trigger staff_search_update_trigger before insert or update on staff
for each row execute function staff_search_update();

drop trigger if exists department_search_update_trigger on departments;
create trigger department_search_update_trigger before insert or update on departments
for each row execute function department_search_update();

drop trigger if exists service_search_update_trigger on services;
create trigger service_search_update_trigger before insert or update on services
for each row execute function service_search_update();

create index if not exists staff_search_vector_idx on staff using gin(search_vector);
create index if not exists departments_search_vector_idx on departments using gin(search_vector);
create index if not exists services_search_vector_idx on services using gin(search_vector);

create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_departments_updated_at on departments;
create trigger set_departments_updated_at before update on departments
for each row execute function set_updated_at();

drop trigger if exists set_staff_updated_at on staff;
create trigger set_staff_updated_at before update on staff
for each row execute function set_updated_at();

alter table data_sources enable row level security;
alter table import_batches enable row level security;
alter table departments enable row level security;
alter table staff enable row level security;
alter table tags enable row level security;
alter table staff_tags enable row level security;
alter table services enable row level security;
alter table search_logs enable row level security;
alter table admin_roles enable row level security;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_roles where user_id = auth.uid());
$$;

create or replace function is_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_roles where user_id = auth.uid() and role = 'super_admin');
$$;

drop policy if exists "Public read sources used by verified records" on data_sources;
create policy "Public read sources used by verified records"
on data_sources for select using (is_active = true);

drop policy if exists "Admins manage data sources" on data_sources;
create policy "Admins manage data sources"
on data_sources for all using (is_admin()) with check (is_admin());

drop policy if exists "Admins read import batches" on import_batches;
create policy "Admins read import batches"
on import_batches for select using (is_admin());

drop policy if exists "Public read completed import batch labels" on import_batches;
create policy "Public read completed import batch labels"
on import_batches for select using (status = 'completed');

drop policy if exists "Public read verified departments" on departments;
create policy "Public read verified departments"
on departments for select using (verification_status = 'verified');

drop policy if exists "Public read verified staff" on staff;
create policy "Public read verified staff"
on staff for select using (is_active = true and verification_status = 'verified');

drop policy if exists "Public read tags" on tags;
create policy "Public read tags" on tags for select using (true);

drop policy if exists "Public read staff tags" on staff_tags;
create policy "Public read staff tags" on staff_tags for select using (true);

drop policy if exists "Public read verified services" on services;
create policy "Public read verified services"
on services for select using (verification_status = 'verified');

drop policy if exists "Admins manage departments" on departments;
create policy "Admins manage departments"
on departments for all using (is_admin()) with check (is_admin());

drop policy if exists "Admins manage staff" on staff;
create policy "Admins manage staff"
on staff for all using (is_admin()) with check (is_admin());

drop policy if exists "Admins manage tags" on tags;
create policy "Admins manage tags"
on tags for all using (is_admin()) with check (is_admin());

drop policy if exists "Admins manage staff tags" on staff_tags;
create policy "Admins manage staff tags"
on staff_tags for all using (is_admin()) with check (is_admin());

drop policy if exists "Admins manage services" on services;
create policy "Admins manage services"
on services for all using (is_admin()) with check (is_admin());

drop policy if exists "Anyone can insert search logs" on search_logs;
create policy "Anyone can insert search logs"
on search_logs for insert with check (true);

drop policy if exists "Admins read search logs" on search_logs;
create policy "Admins read search logs"
on search_logs for select using (is_admin());

drop policy if exists "Admins read roles" on admin_roles;
create policy "Admins read roles"
on admin_roles for select using (auth.uid() = user_id or is_super_admin());

drop policy if exists "Super admins manage roles" on admin_roles;
create policy "Super admins manage roles"
on admin_roles for all using (is_super_admin()) with check (is_super_admin());

create or replace function search_directory(search_query text, result_limit int default 20)
returns table (
  result_type text,
  result_id uuid,
  name text,
  subtitle text,
  rank float4
) language sql stable as $$
  select 'staff'::text, s.id, s.full_name, s.title,
    ts_rank(s.search_vector, plainto_tsquery('english', search_query)) as rank
  from staff s
  where s.search_vector @@ plainto_tsquery('english', search_query)
    and s.is_active = true
    and s.verification_status = 'verified'
  union all
  select 'department'::text, d.id, d.name, d.description,
    ts_rank(d.search_vector, plainto_tsquery('english', search_query)) as rank
  from departments d
  where d.search_vector @@ plainto_tsquery('english', search_query)
    and d.verification_status = 'verified'
  union all
  select 'service'::text, sv.id, sv.name, sv.description,
    ts_rank(sv.search_vector, plainto_tsquery('english', search_query)) as rank
  from services sv
  where sv.search_vector @@ plainto_tsquery('english', search_query)
    and sv.verification_status = 'verified'
  order by rank desc
  limit result_limit;
$$;

-- Explicit API grants. Required when "automatically expose new tables" is disabled.
grant usage on schema public to anon, authenticated, service_role;

grant select on data_sources to anon, authenticated;
grant select on import_batches to anon, authenticated;
grant select on departments to anon, authenticated;
grant select on staff to anon, authenticated;
grant select on tags to anon, authenticated;
grant select on staff_tags to anon, authenticated;
grant select on services to anon, authenticated;
grant insert on search_logs to anon, authenticated;

grant all privileges on data_sources to service_role;
grant all privileges on import_batches to service_role;
grant all privileges on departments to service_role;
grant all privileges on staff to service_role;
grant all privileges on tags to service_role;
grant all privileges on staff_tags to service_role;
grant all privileges on services to service_role;
grant all privileges on admin_roles to service_role;
grant all privileges on search_logs to service_role;

grant execute on function search_directory(text, int) to anon, authenticated, service_role;
