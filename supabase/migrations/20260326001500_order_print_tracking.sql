alter table public.orders
  add column if not exists printed_at timestamptz,
  add column if not exists last_printed_at timestamptz,
  add column if not exists reprint_count integer not null default 0;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'orders_reprint_count_nonnegative'
  ) then
    alter table public.orders
      add constraint orders_reprint_count_nonnegative
      check (reprint_count >= 0);
  end if;
end $$;

create index if not exists orders_store_printed_at_idx
  on public.orders (store_id, printed_at, placed_at desc);
