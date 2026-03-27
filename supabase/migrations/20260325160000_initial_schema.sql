-- Extensions
create extension if not exists pgcrypto;

-- Enums
do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'app_role'
  ) then
    create type public.app_role as enum ('owner', 'admin', 'manager', 'staff', 'customer');
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'order_status'
  ) then
    create type public.order_status as enum (
      'pending',
      'confirmed',
      'preparing',
      'ready_for_pickup',
      'out_for_delivery',
      'delivered',
      'cancelled'
    );
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'payment_status'
  ) then
    create type public.payment_status as enum (
      'pending',
      'authorized',
      'paid',
      'failed',
      'refunded',
      'cancelled'
    );
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'payment_method'
  ) then
    create type public.payment_method as enum (
      'pix',
      'credit_card',
      'debit_card',
      'cash',
      'voucher',
      'wallet'
    );
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'coupon_discount_type'
  ) then
    create type public.coupon_discount_type as enum ('percentage', 'fixed', 'delivery_free');
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'order_channel'
  ) then
    create type public.order_channel as enum (
      'web',
      'admin',
      'whatsapp',
      'instagram',
      'marketplace',
      'pos'
    );
  end if;
end
$$;

-- Tables
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  legal_name text,
  contact_email text,
  contact_phone text,
  timezone text not null default 'America/Sao_Paulo',
  currency_code text not null default 'BRL',
  bootstrap_admin_email text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  store_id uuid references public.stores (id) on delete set null,
  role public.app_role not null default 'customer',
  full_name text,
  email text,
  avatar_url text,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (store_id, slug)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  slug text not null,
  name text not null,
  short_description text,
  description text,
  image_url text,
  base_price numeric(10, 2) not null default 0,
  prep_time_minutes integer,
  display_order integer not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (store_id, slug)
);

create table if not exists public.product_addons (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null,
  description text,
  price numeric(10, 2) not null default 0,
  is_required boolean not null default false,
  max_quantity integer not null default 1,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  document text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  label text,
  recipient_name text,
  phone text,
  street text not null,
  number text,
  complement text,
  neighborhood text,
  city text not null,
  state text not null,
  postal_code text not null,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  code text not null,
  title text not null,
  description text,
  discount_type public.coupon_discount_type not null,
  discount_value numeric(10, 2) not null default 0,
  minimum_order_amount numeric(10, 2) not null default 0,
  max_discount_amount numeric(10, 2),
  usage_limit integer,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (store_id, code)
);

create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null unique references public.stores (id) on delete cascade,
  minimum_order_amount numeric(10, 2) not null default 0,
  estimated_prep_time_minutes integer not null default 12,
  delivery_radius_km numeric(6, 2) not null default 5,
  supports_pickup boolean not null default true,
  supports_delivery boolean not null default true,
  currency_code text not null default 'BRL',
  whatsapp_number text,
  checkout_note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  fee_amount numeric(10, 2) not null default 0,
  minimum_order_amount numeric(10, 2) not null default 0,
  radius_km numeric(6, 2),
  estimated_delivery_minutes integer not null default 30,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete set null,
  address_id uuid references public.addresses (id) on delete set null,
  coupon_id uuid references public.coupons (id) on delete set null,
  code text not null,
  channel public.order_channel not null default 'web',
  status public.order_status not null default 'pending',
  notes text,
  subtotal_amount numeric(10, 2) not null default 0,
  discount_amount numeric(10, 2) not null default 0,
  delivery_fee_amount numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null default 0,
  placed_at timestamptz not null default timezone('utc', now()),
  confirmed_at timestamptz,
  fulfilled_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (store_id, code)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(10, 2) not null default 0,
  total_price numeric(10, 2) not null default 0,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  note text,
  changed_by_profile_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  order_id uuid not null unique references public.orders (id) on delete cascade,
  provider text,
  provider_reference text,
  method public.payment_method not null,
  status public.payment_status not null default 'pending',
  amount numeric(10, 2) not null default 0,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Indexes
create unique index if not exists stores_bootstrap_admin_email_unique
  on public.stores (lower(bootstrap_admin_email))
  where bootstrap_admin_email is not null;

create index if not exists profiles_store_id_idx on public.profiles (store_id);
create index if not exists categories_store_id_idx on public.categories (store_id);
create index if not exists products_store_id_idx on public.products (store_id);
create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists product_addons_store_id_idx on public.product_addons (store_id);
create index if not exists product_addons_product_id_idx on public.product_addons (product_id);
create index if not exists customers_store_id_idx on public.customers (store_id);
create index if not exists addresses_store_id_idx on public.addresses (store_id);
create index if not exists addresses_customer_id_idx on public.addresses (customer_id);
create index if not exists coupons_store_id_idx on public.coupons (store_id);
create index if not exists store_settings_store_id_idx on public.store_settings (store_id);
create index if not exists delivery_zones_store_id_idx on public.delivery_zones (store_id);
create index if not exists orders_store_id_idx on public.orders (store_id);
create index if not exists orders_customer_id_idx on public.orders (customer_id);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_store_id_idx on public.order_items (store_id);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_status_history_store_id_idx on public.order_status_history (store_id);
create index if not exists order_status_history_order_id_idx on public.order_status_history (order_id);
create index if not exists payments_store_id_idx on public.payments (store_id);

-- Functions
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.current_store_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select store_id
  from public.profiles
  where id = auth.uid()
    and is_active = true
  limit 1;
$$;

create or replace function public.is_workspace_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
      and store_id is not null
      and role in ('owner', 'admin', 'manager', 'staff')
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  matched_store_id uuid;
begin
  select id
    into matched_store_id
  from public.stores
  where bootstrap_admin_email is not null
    and lower(bootstrap_admin_email) = lower(new.email)
  limit 1;

  insert into public.profiles (
    id,
    store_id,
    role,
    full_name,
    email,
    avatar_url,
    is_active
  )
  values (
    new.id,
    matched_store_id,
    case
      when matched_store_id is not null then 'owner'::public.app_role
      else 'customer'::public.app_role
    end,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    new.email,
    new.raw_user_meta_data ->> 'avatar_url',
    true
  )
  on conflict (id) do update
    set store_id = coalesce(public.profiles.store_id, excluded.store_id),
        role =
          case
            when public.profiles.role = 'customer'::public.app_role and excluded.store_id is not null
              then 'owner'::public.app_role
            else public.profiles.role
          end,
        full_name = coalesce(public.profiles.full_name, excluded.full_name),
        email = excluded.email,
        avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url),
        is_active = true,
        updated_at = timezone('utc', now());

  return new;
end;
$$;

-- Triggers
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

drop trigger if exists stores_set_updated_at on public.stores;
create trigger stores_set_updated_at
before update on public.stores
for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists product_addons_set_updated_at on public.product_addons;
create trigger product_addons_set_updated_at
before update on public.product_addons
for each row execute function public.set_updated_at();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

drop trigger if exists addresses_set_updated_at on public.addresses;
create trigger addresses_set_updated_at
before update on public.addresses
for each row execute function public.set_updated_at();

drop trigger if exists coupons_set_updated_at on public.coupons;
create trigger coupons_set_updated_at
before update on public.coupons
for each row execute function public.set_updated_at();

drop trigger if exists store_settings_set_updated_at on public.store_settings;
create trigger store_settings_set_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

drop trigger if exists delivery_zones_set_updated_at on public.delivery_zones;
create trigger delivery_zones_set_updated_at
before update on public.delivery_zones
for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists order_items_set_updated_at on public.order_items;
create trigger order_items_set_updated_at
before update on public.order_items
for each row execute function public.set_updated_at();

drop trigger if exists payments_set_updated_at on public.payments;
create trigger payments_set_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

-- RLS
alter table public.stores enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_addons enable row level security;
alter table public.customers enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.store_settings enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.coupons enable row level security;
alter table public.payments enable row level security;

-- Grants
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products to anon;
grant all on all tables in schema public to authenticated;
grant all on all sequences in schema public to authenticated;

-- Policies
drop policy if exists "stores admin read" on public.stores;
create policy "stores admin read"
on public.stores
for select
to authenticated
using (public.is_workspace_admin() and id = public.current_store_id());

drop policy if exists "stores admin update" on public.stores;
create policy "stores admin update"
on public.stores
for update
to authenticated
using (public.is_workspace_admin() and id = public.current_store_id())
with check (public.is_workspace_admin() and id = public.current_store_id());

drop policy if exists "profiles read own or store" on public.profiles;
create policy "profiles read own or store"
on public.profiles
for select
to authenticated
using (
  id = auth.uid()
  or (public.is_workspace_admin() and store_id = public.current_store_id())
);

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update"
on public.profiles
for update
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "categories public read active" on public.categories;
create policy "categories public read active"
on public.categories
for select
using (is_active = true);

drop policy if exists "categories admin manage" on public.categories;
create policy "categories admin manage"
on public.categories
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "products public read active" on public.products;
create policy "products public read active"
on public.products
for select
using (is_active = true);

drop policy if exists "products admin manage" on public.products;
create policy "products admin manage"
on public.products
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "product_addons admin manage" on public.product_addons;
create policy "product_addons admin manage"
on public.product_addons
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "customers admin manage" on public.customers;
create policy "customers admin manage"
on public.customers
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "addresses admin manage" on public.addresses;
create policy "addresses admin manage"
on public.addresses
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "orders admin manage" on public.orders;
create policy "orders admin manage"
on public.orders
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "order_items admin manage" on public.order_items;
create policy "order_items admin manage"
on public.order_items
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "order_status_history admin manage" on public.order_status_history;
create policy "order_status_history admin manage"
on public.order_status_history
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "store_settings admin manage" on public.store_settings;
create policy "store_settings admin manage"
on public.store_settings
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "delivery_zones admin manage" on public.delivery_zones;
create policy "delivery_zones admin manage"
on public.delivery_zones
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "coupons admin manage" on public.coupons;
create policy "coupons admin manage"
on public.coupons
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());

drop policy if exists "payments admin manage" on public.payments;
create policy "payments admin manage"
on public.payments
for all
to authenticated
using (public.is_workspace_admin() and store_id = public.current_store_id())
with check (public.is_workspace_admin() and store_id = public.current_store_id());
