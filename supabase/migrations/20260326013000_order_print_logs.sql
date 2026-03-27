create table if not exists public.order_print_logs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  source text not null check (source in ('manual', 'bridge')),
  status text not null check (status in ('printed', 'failed')),
  printer_name text,
  printer_id text,
  bridge_id text,
  message text,
  metadata jsonb not null default '{}'::jsonb,
  printed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists order_print_logs_order_created_idx
  on public.order_print_logs (order_id, created_at desc);

create index if not exists order_print_logs_store_status_created_idx
  on public.order_print_logs (store_id, status, created_at desc);
