create table if not exists public.print_bridges (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  bridge_id text not null,
  reported_status text not null default 'not_configured',
  printer_name text,
  auto_print_enabled boolean not null default false,
  app_version text,
  machine_name text,
  last_error text,
  connection_message text,
  last_seen_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'print_bridges_store_bridge_unique'
  ) then
    alter table public.print_bridges
      add constraint print_bridges_store_bridge_unique unique (store_id, bridge_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'print_bridges_reported_status_valid'
  ) then
    alter table public.print_bridges
      add constraint print_bridges_reported_status_valid
      check (reported_status in ('not_configured', 'configured', 'connected', 'printing', 'error'));
  end if;
end $$;

create index if not exists print_bridges_store_last_seen_idx
  on public.print_bridges (store_id, last_seen_at desc);
