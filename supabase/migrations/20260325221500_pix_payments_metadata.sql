alter table public.payments
  add column if not exists external_reference text,
  add column if not exists status_detail text,
  add column if not exists qr_code text,
  add column if not exists qr_code_base64 text,
  add column if not exists ticket_url text,
  add column if not exists expires_at timestamptz,
  add column if not exists webhook_last_payload jsonb;

create index if not exists payments_provider_reference_idx
  on public.payments (provider_reference);

create index if not exists payments_external_reference_idx
  on public.payments (external_reference);
