create table if not exists public.store_payment_settings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  provider text not null default 'mercadopago',
  pix_enabled boolean not null default false,
  credential_mode text not null default 'global',
  public_key text,
  access_token_encrypted text,
  access_token_last4 text,
  last_validated_at timestamptz,
  last_validation_status text,
  last_validation_message text,
  last_webhook_validated_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'store_payment_settings_store_unique'
  ) then
    alter table public.store_payment_settings
      add constraint store_payment_settings_store_unique unique (store_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'store_payment_settings_provider_valid'
  ) then
    alter table public.store_payment_settings
      add constraint store_payment_settings_provider_valid
      check (provider in ('mercadopago'));
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'store_payment_settings_credential_mode_valid'
  ) then
    alter table public.store_payment_settings
      add constraint store_payment_settings_credential_mode_valid
      check (credential_mode in ('global', 'store'));
  end if;
end $$;

create index if not exists store_payment_settings_store_idx
  on public.store_payment_settings (store_id);

drop trigger if exists store_payment_settings_set_updated_at on public.store_payment_settings;
create trigger store_payment_settings_set_updated_at
before update on public.store_payment_settings
for each row execute function public.set_updated_at();

alter table public.store_payment_settings enable row level security;

drop policy if exists "store_payment_settings admin manage" on public.store_payment_settings;
create policy "store_payment_settings admin manage"
on public.store_payment_settings
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());
