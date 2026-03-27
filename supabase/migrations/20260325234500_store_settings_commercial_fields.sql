alter table public.store_settings
  add column if not exists logo_url text,
  add column if not exists favicon_url text,
  add column if not exists business_hours text,
  add column if not exists institutional_message text,
  add column if not exists is_open boolean not null default true,
  add column if not exists base_delivery_fee numeric(10, 2) not null default 0;
