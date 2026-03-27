alter table public.store_settings
  add column if not exists display_name text,
  add column if not exists message_signature text,
  add column if not exists default_support_message text,
  add column if not exists default_delivery_message text;
