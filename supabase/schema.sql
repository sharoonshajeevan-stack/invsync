-- ==============================================================================
-- InvSync Pro - Supabase PostgreSQL Database Schema
-- Run this entire file in: Supabase Dashboard > SQL Editor > New Query
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- 1. PROFILES  (linked to Supabase Auth)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text unique not null,
    full_name text,
    role text default 'admin' check (role in ('admin', 'employee')),
    department text default 'Operations',
    avatar_url text,
    phone text,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select" on public.profiles;
drop policy if exists "profiles_insert" on public.profiles;
drop policy if exists "profiles_update" on public.profiles;

create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- ─────────────────────────────────────────────────────────────
-- Auto-create profile on Auth signup  (paste + run separately
-- if this block gives trouble in the dashboard)
-- ─────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $func$
begin
  insert into public.profiles (id, email, full_name, role, department)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'admin'),
    coalesce(new.raw_user_meta_data->>'department', 'Operations')
  )
  on conflict (id) do nothing;
  return new;
end;
$func$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ─────────────────────────────────────────────────────────────
-- 2. INVENTORY  (Asset Catalog)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.inventory (
    id uuid default uuid_generate_v4() primary key,
    sku text unique not null,
    name text not null,
    category text not null,
    status text default 'In Stock' check (status in ('In Stock', 'Low Stock', 'Out of Stock', 'Maintenance')),
    quantity integer default 0,
    min_quantity integer default 10,
    unit_price numeric(12, 2) default 0.00,
    location text default 'Warehouse A',
    assigned_to text,
    notes text,
    created_at timestamptz default now() not null
);

alter table public.inventory enable row level security;

drop policy if exists "inventory_select" on public.inventory;
drop policy if exists "inventory_insert" on public.inventory;
drop policy if exists "inventory_update" on public.inventory;
drop policy if exists "inventory_delete" on public.inventory;

create policy "inventory_select" on public.inventory for select using (true);
create policy "inventory_insert" on public.inventory for insert with check (true);
create policy "inventory_update" on public.inventory for update using (true);
create policy "inventory_delete" on public.inventory for delete using (true);


-- ─────────────────────────────────────────────────────────────
-- 3. ATTENDANCE
-- ─────────────────────────────────────────────────────────────
create table if not exists public.attendance (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete set null,
    employee_name text not null,
    employee_role text default 'Employee',
    department text default 'Logistics',
    date date default current_date not null,
    check_in text,
    check_out text,
    status text default 'Present' check (status in ('Present', 'Late', 'Absent', 'On Leave')),
    location text default 'HQ Office',
    notes text,
    created_at timestamptz default now() not null
);

alter table public.attendance enable row level security;

drop policy if exists "attendance_select" on public.attendance;
drop policy if exists "attendance_insert" on public.attendance;
drop policy if exists "attendance_update" on public.attendance;

create policy "attendance_select" on public.attendance for select using (true);
create policy "attendance_insert" on public.attendance for insert with check (true);
create policy "attendance_update" on public.attendance for update using (true);


-- ─────────────────────────────────────────────────────────────
-- 4. PURCHASES / INVOICES
-- ─────────────────────────────────────────────────────────────
create table if not exists public.purchases (
    id uuid default uuid_generate_v4() primary key,
    invoice_number text unique not null,
    supplier text not null,
    category text default 'Hardware',
    total_amount numeric(12, 2) default 0.00,
    status text default 'PAID' check (status in ('PAID', 'PENDING', 'DRAFT', 'CANCELLED')),
    issue_date date default current_date not null,
    due_date date default (current_date + interval '30 days'),
    items jsonb default '[]'::jsonb,
    created_at timestamptz default now() not null
);

alter table public.purchases enable row level security;

drop policy if exists "purchases_select" on public.purchases;
drop policy if exists "purchases_insert" on public.purchases;
drop policy if exists "purchases_update" on public.purchases;

create policy "purchases_select" on public.purchases for select using (true);
create policy "purchases_insert" on public.purchases for insert with check (true);
create policy "purchases_update" on public.purchases for update using (true);


-- ==============================================================================
-- SEED DATA  (safe to re-run, skips duplicates)
-- ==============================================================================
insert into public.inventory (sku, name, category, status, quantity, min_quantity, unit_price, location, assigned_to)
values
  ('SKU-MBP-16',  'MacBook Pro 16" M3 Max',            'Hardware',              'In Stock',  45,  10, 3499.00, 'Zone A - Shelf 04',  'Engineering Team'),
  ('SKU-IPH-15',  'iPhone 15 Pro Enterprise',           'Mobile Devices',        'In Stock', 120,  20, 1199.00, 'Zone B - Locker 12', 'Sales Department'),
  ('SKU-MON-4K',  'Dell UltraSharp 32" 4K',             'Displays',              'In Stock',  88,  15,  899.00, 'Zone A - Shelf 08',  'Design Studio'),
  ('SKU-SRV-R7',  'Dell PowerEdge R760 Rack Server',    'Servers',               'Low Stock',  4,   5,12500.00, 'Server Room Beta',   'IT Infrastructure'),
  ('SKU-SWT-48',  'Cisco Catalyst 48-Port PoE Switch',  'Networking',            'In Stock',  24,   8, 4200.00, 'Zone C - Rack 02',   'Network Operations'),
  ('SKU-NV-A100', 'NVIDIA A100 Tensor Core GPU 80GB',   'Accelerators',          'Low Stock',  6,   8,14500.00, 'High-Sec Vault 1',   'AI Research Lab'),
  ('SKU-YUB-5C',  'YubiKey 5C NFC Security Key',        'Security Tokens',       'In Stock', 350,  50,   55.00, 'Zone D - Drawer 01', 'All Staff')
on conflict (sku) do nothing;

insert into public.attendance (employee_name, employee_role, department, date, check_in, check_out, status, location)
values
  ('Alex Rivera',   'Warehouse Lead',      'Logistics',    current_date, '08:32 AM', '05:15 PM', 'Present', 'HQ Office'),
  ('Jamie Patel',   'Inventory Analyst',   'Operations',   current_date, '09:05 AM', '05:30 PM', 'Late',    'Zone A'),
  ('Robert Chen',   'Supervisor',          'Procurement',  current_date, null,       null,        'Absent',  'HQ Office'),
  ('Emily Jones',   'Logistics Officer',   'Logistics',    current_date, '08:45 AM', null,        'Present', 'East Gate')
on conflict do nothing;

insert into public.purchases (invoice_number, supplier, category, total_amount, status, issue_date)
values
  ('INV-2024-001', 'Apple Enterprise Sales',     'Hardware',       48980.00, 'PAID',    current_date - 10),
  ('INV-2024-002', 'Dell Technologies Global',   'Infrastructure',112500.00, 'PAID',    current_date - 5),
  ('INV-2024-003', 'Cisco Systems Logistics',    'Networking',     25200.00, 'PENDING', current_date - 2)
on conflict (invoice_number) do nothing;
