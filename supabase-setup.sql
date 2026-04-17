-- ============================================================
-- AXON HUB — Supabase Setup
-- Corre este SQL en: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Clients
create table if not exists clients (
  id text primary key,
  name text not null,
  industry text,
  contact text,
  role text,
  employees int,
  revenue text,
  stage int default 1,
  value numeric default 0,
  completed_checks text[] default '{}',
  check_data jsonb default '{}',
  assigned_to text,
  notes text,
  created_at date default current_date,
  updated_at date default current_date
);

-- Projects
create table if not exists projects (
  id text primary key,
  client_id text references clients(id) on delete set null,
  name text not null,
  status text default 'planning',
  start_date date,
  end_date date,
  progress int default 0,
  milestones jsonb default '[]',
  provider jsonb default '{}',
  assigned_to text,
  notes text,
  created_at date default current_date
);

-- Invoices
create table if not exists invoices (
  id text primary key,
  client_id text references clients(id) on delete set null,
  concept text,
  amount numeric default 0,
  status text default 'quoted',
  date date,
  due_date date,
  paid_date date
);

-- Quotes
create table if not exists quotes (
  id text primary key,
  client_id text references clients(id) on delete set null,
  title text,
  items jsonb default '[]',
  total numeric default 0,
  status text default 'draft',
  date date,
  valid_until date,
  notes text
);

-- Interactions (CRM)
create table if not exists interactions (
  id text primary key,
  client_id text references clients(id) on delete set null,
  type text,
  date date,
  note text
);

-- Calendar events
create table if not exists events (
  id text primary key,
  title text,
  date date,
  time text,
  type text,
  client_id text,
  notes text
);

-- Team members
create table if not exists team (
  id text primary key,
  name text not null,
  role text,
  email text,
  color text
);

-- Support tickets
create table if not exists tickets (
  id text primary key,
  client_id text references clients(id) on delete set null,
  title text not null,
  description text,
  priority text default 'medium',
  status text default 'open',
  assigned_to text,
  created_at date default current_date,
  resolved_at date
);

-- Diagnostics (key-value for flexibility)
create table if not exists diagnostics (
  key text primary key,
  data jsonb default '{}'
);

-- ============================================================
-- Row Level Security (RLS)
-- Para uso interno: permitimos todo a usuarios autenticados
-- ============================================================

alter table clients enable row level security;
alter table projects enable row level security;
alter table invoices enable row level security;
alter table quotes enable row level security;
alter table interactions enable row level security;
alter table events enable row level security;
alter table team enable row level security;
alter table tickets enable row level security;
alter table diagnostics enable row level security;

-- Policies: authenticated users can do everything
create policy "auth_all" on clients for all using (auth.role() = 'authenticated');
create policy "auth_all" on projects for all using (auth.role() = 'authenticated');
create policy "auth_all" on invoices for all using (auth.role() = 'authenticated');
create policy "auth_all" on quotes for all using (auth.role() = 'authenticated');
create policy "auth_all" on interactions for all using (auth.role() = 'authenticated');
create policy "auth_all" on events for all using (auth.role() = 'authenticated');
create policy "auth_all" on team for all using (auth.role() = 'authenticated');
create policy "auth_all" on tickets for all using (auth.role() = 'authenticated');
create policy "auth_all" on diagnostics for all using (auth.role() = 'authenticated');
