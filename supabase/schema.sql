-- Shree Smart Library — Phase 1 Schema (RBAC + Multi-Branch Library Setup + Discount Codes)

create table if not exists roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text default '',
  is_super_admin boolean not null default false,
  created_at timestamptz default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  mobile text not null,
  email text,
  role_id uuid references roles(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid references roles(id) on delete cascade,
  module_key text not null,
  access_level text not null check (access_level in ('write', 'read', 'view_only', 'none')),
  unique(role_id, module_key)
);

create table if not exists library_profile (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Shree Smart Library',
  owner_name text default '',
  owner_mobile text default '',
  address text not null default '',
  google_maps_url text not null default '',
  logo_url text not null default '',
  is_24_hours boolean not null default true,
  open_time text default '06:00',
  close_time text default '22:00',
  whatsapp_number text default '',
  instagram_url text default '',
  facebook_url text default '',
  other_socials text default '',
  updated_at timestamptz default now()
);

create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text default '',
  created_at timestamptz default now()
);

create table if not exists floors (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches(id) on delete cascade,
  name text not null,
  created_at timestamptz default now()
);

create table if not exists zones (
  id uuid primary key default gen_random_uuid(),
  floor_id uuid references floors(id) on delete cascade,
  name text not null,
  total_seats integer not null default 60,
  cooling text not null default 'AC',
  gender_rule text not null default 'All',
  purpose text default 'Silent Study',
  created_at timestamptz default now()
);

create table if not exists slots (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_time text not null,
  end_time text not null,
  created_at timestamptz default now()
);

create table if not exists plans (
  id text primary key,
  name text not null,
  monthly_price integer not null,
  registration_fee integer not null default 100,
  discount_allowed boolean not null default true
);

create table if not exists plan_slots (
  id uuid primary key default gen_random_uuid(),
  plan_id text references plans(id) on delete cascade,
  slot_id uuid references slots(id) on delete cascade,
  unique(plan_id, slot_id)
);

create table if not exists discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('flat', 'percent')),
  discount_value integer not null check (discount_value > 0),
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

create table if not exists app_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);

grant all on table public.app_state to anon, authenticated;
alter table public.app_state enable row level security;
drop policy if exists "anon_all_app_state" on public.app_state;
create policy "anon_all_app_state" on public.app_state for all to anon, authenticated using (true) with check (true);
