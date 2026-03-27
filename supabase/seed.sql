-- TemChurros bootstrap seed

insert into public.stores (
  id,
  slug,
  name,
  legal_name,
  contact_email,
  contact_phone,
  timezone,
  currency_code,
  bootstrap_admin_email,
  is_active
)
values (
  '11111111-1111-4111-8111-111111111111',
  'temchurros',
  'TemChurros Food Tech',
  'TemChurros Operacoes Digitais LTDA',
  'operacao@temchurros.com',
  '+55 11 99888-2400',
  'America/Sao_Paulo',
  'BRL',
  'admin@temchurros.com',
  true
)
on conflict (slug) do update
set name = excluded.name,
    legal_name = excluded.legal_name,
    contact_email = excluded.contact_email,
    contact_phone = excluded.contact_phone,
    bootstrap_admin_email = excluded.bootstrap_admin_email,
    updated_at = timezone('utc', now());

insert into public.store_settings (
  id,
  store_id,
  minimum_order_amount,
  estimated_prep_time_minutes,
  base_delivery_fee,
  delivery_radius_km,
  supports_pickup,
  supports_delivery,
  currency_code,
  whatsapp_number,
  checkout_note,
  business_hours,
  display_name,
  message_signature,
  default_support_message,
  default_delivery_message,
  institutional_message,
  is_open,
  logo_url,
  favicon_url
)
values (
  '11111111-1111-4111-8111-222222222222',
  '11111111-1111-4111-8111-111111111111',
  18.00,
  12,
  7.90,
  7.50,
  true,
  true,
  'BRL',
  '+55 11 99888-2400',
  'Embalagens premium e combos assinatura saem com prioridade nas janelas de pico.',
  'Segunda a quinta 11h30 as 22h | Sexta a domingo 12h as 23h',
  'TemChurros',
  'Equipe TemChurros',
  'Se precisar de ajuda com pagamento, retirada ou alteracao do pedido, responda esta mensagem e nossa operacao segue com voce.',
  'Estamos acompanhando sua entrega em tempo real. Se precisar falar com o motoboy ou confirmar referencia, responda esta mensagem.',
  'Churros autorais com operacao digital pronta para pedidos proprios, retirada e entrega premium.',
  true,
  'https://images.unsplash.com/photo-1520209759809-a9bcb6cb3241?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1520209759809-a9bcb6cb3241?auto=format&fit=crop&w=128&q=80'
)
on conflict (store_id) do update
set minimum_order_amount = excluded.minimum_order_amount,
    estimated_prep_time_minutes = excluded.estimated_prep_time_minutes,
    base_delivery_fee = excluded.base_delivery_fee,
    delivery_radius_km = excluded.delivery_radius_km,
    supports_pickup = excluded.supports_pickup,
    supports_delivery = excluded.supports_delivery,
    whatsapp_number = excluded.whatsapp_number,
    checkout_note = excluded.checkout_note,
    business_hours = excluded.business_hours,
    display_name = excluded.display_name,
    message_signature = excluded.message_signature,
    default_support_message = excluded.default_support_message,
    default_delivery_message = excluded.default_delivery_message,
    institutional_message = excluded.institutional_message,
    is_open = excluded.is_open,
    logo_url = excluded.logo_url,
    favicon_url = excluded.favicon_url,
    updated_at = timezone('utc', now());

insert into public.categories (id, store_id, slug, name, description, display_order, is_active)
values
  (
    '22222222-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    'classicos',
    'Classicos de fluxo rapido',
    'Receitas pensadas para alto giro e consistencia na operacao.',
    1,
    true
  ),
  (
    '22222222-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'linha-assinatura',
    'Linha assinatura',
    'Produtos premium com maior valor percebido e finalizacao de vitrine.',
    2,
    true
  ),
  (
    '22222222-1111-4111-8111-333333333333',
    '11111111-1111-4111-8111-111111111111',
    'combos',
    'Combos de conversao',
    'Bundles pensados para elevar ticket medio nos horarios de pico.',
    3,
    true
  ),
  (
    '22222222-1111-4111-8111-444444444444',
    '11111111-1111-4111-8111-111111111111',
    'bebidas-autorais',
    'Bebidas autorais',
    'Complementos frios para fechar a experiencia premium.',
    4,
    true
  )
on conflict (store_id, slug) do update
set name = excluded.name,
    description = excluded.description,
    display_order = excluded.display_order,
    is_active = excluded.is_active,
    updated_at = timezone('utc', now());

insert into public.products (
  id,
  store_id,
  category_id,
  slug,
  name,
  short_description,
  description,
  image_url,
  base_price,
  prep_time_minutes,
  display_order,
  is_featured,
  is_active
)
values
  (
    '33333333-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    '22222222-1111-4111-8111-222222222222',
    'brasa-paulista',
    'Brasa Paulista',
    'Doce de leite lento com finalizacao crocante.',
    'Massa dourada, doce de leite de cozimento lento e crocante de amendoim torrado.',
    'https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=1200&q=80',
    24.90,
    8,
    1,
    true,
    true
  ),
  (
    '33333333-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    '22222222-1111-4111-8111-111111111111',
    'nuvem-de-leite',
    'Nuvem de Leite',
    'Leite ninho com camada fina de acucar tostado.',
    'Churros leve com recheio cremoso de leite ninho e finalizacao de acucar tostado.',
    'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80',
    18.90,
    6,
    2,
    false,
    true
  ),
  (
    '33333333-1111-4111-8111-333333333333',
    '11111111-1111-4111-8111-111111111111',
    '22222222-1111-4111-8111-333333333333',
    'tem-prime-box',
    'Tem Prime Box',
    'Trio assinatura com bebida autoral.',
    'Trio de sabores assinatura com bebida autoral gelada para compartilhamento premium.',
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
    49.90,
    10,
    1,
    true,
    true
  ),
  (
    '33333333-1111-4111-8111-444444444444',
    '11111111-1111-4111-8111-111111111111',
    '22222222-1111-4111-8111-444444444444',
    'espresso-caramelado',
    'Espresso Caramelado',
    'Cafe gelado com caramelo leve e toque citrico.',
    'Cafe gelado com caramelo leve e toque citrico para equilibrar a linha premium.',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
    14.90,
    4,
    1,
    false,
    true
  ),
  (
    '33333333-1111-4111-8111-555555555555',
    '11111111-1111-4111-8111-111111111111',
    '22222222-1111-4111-8111-222222222222',
    'aveludado-da-casa',
    'Aveludado da Casa',
    'Ganache de avela com acabamento dourado.',
    'Ganache de avela com finalizacao dourada para campanhas sazonais e vitrine premium.',
    'https://images.unsplash.com/photo-1481391032119-d89fee407e44?auto=format&fit=crop&w=1200&q=80',
    26.90,
    9,
    3,
    true,
    true
  ),
  (
    '33333333-1111-4111-8111-666666666666',
    '11111111-1111-4111-8111-111111111111',
    '22222222-1111-4111-8111-333333333333',
    'dupla-metrica',
    'Dupla Metrica',
    'Dois sabores complementares para hora do rush.',
    'Dois churros de sabores complementares com foco em conversao no horario de pico.',
    'https://images.unsplash.com/photo-1464306076886-da185f6a9d05?auto=format&fit=crop&w=1200&q=80',
    34.90,
    8,
    2,
    false,
    true
  )
on conflict (store_id, slug) do update
set category_id = excluded.category_id,
    name = excluded.name,
    short_description = excluded.short_description,
    description = excluded.description,
    image_url = excluded.image_url,
    base_price = excluded.base_price,
    prep_time_minutes = excluded.prep_time_minutes,
    display_order = excluded.display_order,
    is_featured = excluded.is_featured,
    is_active = excluded.is_active,
    updated_at = timezone('utc', now());

insert into public.delivery_zones (
  id,
  store_id,
  name,
  fee_amount,
  minimum_order_amount,
  radius_km,
  estimated_delivery_minutes,
  is_active
)
values
  (
    '44444444-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    'Paulista',
    7.90,
    24.90,
    3.50,
    22,
    true
  ),
  (
    '44444444-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'Jardins',
    9.90,
    29.90,
    4.50,
    28,
    true
  ),
  (
    '44444444-1111-4111-8111-333333333333',
    '11111111-1111-4111-8111-111111111111',
    'Consolacao',
    10.90,
    29.90,
    5.50,
    30,
    true
  )
on conflict (id) do update
set name = excluded.name,
    fee_amount = excluded.fee_amount,
    minimum_order_amount = excluded.minimum_order_amount,
    radius_km = excluded.radius_km,
    estimated_delivery_minutes = excluded.estimated_delivery_minutes,
    is_active = excluded.is_active,
    updated_at = timezone('utc', now());

insert into public.coupons (
  id,
  store_id,
  code,
  title,
  description,
  discount_type,
  discount_value,
  minimum_order_amount,
  max_discount_amount,
  usage_limit,
  starts_at,
  ends_at,
  is_active
)
values
  (
    '55555555-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    'BRILHA10',
    'Primeira compra no canal proprio',
    'Desconto inicial para ativacao no checkout da TemChurros.',
    'percentage',
    10.00,
    25.00,
    15.00,
    500,
    timezone('utc', now()) - interval '7 days',
    timezone('utc', now()) + interval '90 days',
    true
  ),
  (
    '55555555-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'PICOBOX',
    'Combo premium no rush',
    'Incentivo focado no pico de sexta a noite.',
    'fixed',
    8.00,
    45.00,
    null,
    300,
    timezone('utc', now()) - interval '1 day',
    timezone('utc', now()) + interval '60 days',
    true
  )
on conflict (store_id, code) do update
set title = excluded.title,
    description = excluded.description,
    discount_type = excluded.discount_type,
    discount_value = excluded.discount_value,
    minimum_order_amount = excluded.minimum_order_amount,
    max_discount_amount = excluded.max_discount_amount,
    usage_limit = excluded.usage_limit,
    starts_at = excluded.starts_at,
    ends_at = excluded.ends_at,
    is_active = excluded.is_active,
    updated_at = timezone('utc', now());

insert into public.customers (
  id,
  store_id,
  full_name,
  email,
  phone,
  document,
  notes,
  is_active
)
values
  (
    '66666666-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    'Larissa Monteiro',
    'larissa.monteiro@example.com',
    '+55 11 97777-1042',
    null,
    'Cliente recorrente de combos premium.',
    true
  ),
  (
    '66666666-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    'Ricardo Alvim',
    'ricardo.alvim@example.com',
    '+55 11 96666-1043',
    null,
    'Melhor resposta a campanhas de almoco.',
    true
  )
on conflict (id) do update
set full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone,
    notes = excluded.notes,
    is_active = excluded.is_active,
    updated_at = timezone('utc', now());

insert into public.addresses (
  id,
  store_id,
  customer_id,
  label,
  recipient_name,
  phone,
  street,
  number,
  complement,
  neighborhood,
  city,
  state,
  postal_code,
  latitude,
  longitude,
  is_default
)
values
  (
    '77777777-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    '66666666-1111-4111-8111-111111111111',
    'Apartamento',
    'Larissa Monteiro',
    '+55 11 97777-1042',
    'Rua Padre Joao Manuel',
    '845',
    'Apto 92',
    'Jardins',
    'Sao Paulo',
    'SP',
    '01411-001',
    -23.567410,
    -46.661220,
    true
  ),
  (
    '77777777-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    '66666666-1111-4111-8111-222222222222',
    'Escritorio',
    'Ricardo Alvim',
    '+55 11 96666-1043',
    'Alameda Santos',
    '390',
    'Conjunto 32',
    'Bela Vista',
    'Sao Paulo',
    'SP',
    '01418-100',
    -23.565920,
    -46.654510,
    true
  )
on conflict (id) do update
set label = excluded.label,
    recipient_name = excluded.recipient_name,
    phone = excluded.phone,
    street = excluded.street,
    number = excluded.number,
    complement = excluded.complement,
    neighborhood = excluded.neighborhood,
    city = excluded.city,
    state = excluded.state,
    postal_code = excluded.postal_code,
    latitude = excluded.latitude,
    longitude = excluded.longitude,
    is_default = excluded.is_default,
    updated_at = timezone('utc', now());

insert into public.orders (
  id,
  store_id,
  customer_id,
  address_id,
  coupon_id,
  code,
  channel,
  status,
  notes,
  subtotal_amount,
  discount_amount,
  delivery_fee_amount,
  total_amount,
  placed_at,
  confirmed_at,
  fulfilled_at,
  printed_at,
  last_printed_at,
  reprint_count
)
values
  (
    '88888888-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    '66666666-1111-4111-8111-111111111111',
    '77777777-1111-4111-8111-111111111111',
    '55555555-1111-4111-8111-111111111111',
    'TC-2401',
    'web',
    'preparing',
    'Caprichar na embalagem premium.',
    64.80,
    6.48,
    7.90,
    66.22,
    timezone('utc', now()) - interval '18 minutes',
    timezone('utc', now()) - interval '16 minutes',
    null,
    timezone('utc', now()) - interval '15 minutes',
    timezone('utc', now()) - interval '15 minutes',
    0
  ),
  (
    '88888888-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    '66666666-1111-4111-8111-222222222222',
    '77777777-1111-4111-8111-222222222222',
    null,
    'TC-2402',
    'web',
    'confirmed',
    'Cliente recorrente do almoco.',
    34.90,
    0.00,
    9.90,
    44.80,
    timezone('utc', now()) - interval '9 minutes',
    timezone('utc', now()) - interval '7 minutes',
    null,
    null,
    null,
    0
  )
on conflict (store_id, code) do update
set customer_id = excluded.customer_id,
    address_id = excluded.address_id,
    coupon_id = excluded.coupon_id,
    channel = excluded.channel,
    status = excluded.status,
    notes = excluded.notes,
    subtotal_amount = excluded.subtotal_amount,
    discount_amount = excluded.discount_amount,
    delivery_fee_amount = excluded.delivery_fee_amount,
    total_amount = excluded.total_amount,
    placed_at = excluded.placed_at,
    confirmed_at = excluded.confirmed_at,
    fulfilled_at = excluded.fulfilled_at,
    printed_at = excluded.printed_at,
    last_printed_at = excluded.last_printed_at,
    reprint_count = excluded.reprint_count,
    updated_at = timezone('utc', now());

insert into public.order_items (
  id,
  store_id,
  order_id,
  product_id,
  product_name,
  quantity,
  unit_price,
  total_price,
  notes
)
values
  (
    '99999999-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-111111111111',
    '33333333-1111-4111-8111-333333333333',
    'Tem Prime Box',
    1,
    49.90,
    49.90,
    null
  ),
  (
    '99999999-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-111111111111',
    '33333333-1111-4111-8111-444444444444',
    'Espresso Caramelado',
    1,
    14.90,
    14.90,
    null
  ),
  (
    '99999999-1111-4111-8111-333333333333',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-222222222222',
    '33333333-1111-4111-8111-666666666666',
    'Dupla Metrica',
    1,
    34.90,
    34.90,
    null
  )
on conflict (id) do update
set product_id = excluded.product_id,
    product_name = excluded.product_name,
    quantity = excluded.quantity,
    unit_price = excluded.unit_price,
    total_price = excluded.total_price,
    notes = excluded.notes,
    updated_at = timezone('utc', now());

insert into public.order_status_history (
  id,
  store_id,
  order_id,
  status,
  note
)
values
  (
    'aaaaaaaa-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-111111111111',
    'pending',
    'Pedido recebido no checkout TemChurros.'
  ),
  (
    'aaaaaaaa-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-111111111111',
    'confirmed',
    'Pagamento aprovado e fila liberada para cozinha.'
  ),
  (
    'aaaaaaaa-1111-4111-8111-333333333333',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-111111111111',
    'preparing',
    'Pedido em montagem premium.'
  ),
  (
    'aaaaaaaa-1111-4111-8111-444444444444',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-222222222222',
    'pending',
    'Pedido recebido no horario de almoco.'
  ),
  (
    'aaaaaaaa-1111-4111-8111-555555555555',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-222222222222',
    'confirmed',
    'Ordem liberada para a linha classica.'
  )
on conflict (id) do nothing;

insert into public.payments (
  id,
  store_id,
  order_id,
  provider,
  provider_reference,
  method,
  status,
  amount,
  paid_at
)
values
  (
    'bbbbbbbb-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-111111111111',
    'stripe',
    'pi_temchurros_2401',
    'credit_card',
    'paid',
    66.22,
    timezone('utc', now()) - interval '17 minutes'
  ),
  (
    'bbbbbbbb-1111-4111-8111-222222222222',
    '11111111-1111-4111-8111-111111111111',
    '88888888-1111-4111-8111-222222222222',
    'pix_gateway',
    'pix_temchurros_2402',
    'pix',
    'authorized',
    44.80,
    timezone('utc', now()) - interval '8 minutes'
  )
on conflict (order_id) do update
set provider = excluded.provider,
    provider_reference = excluded.provider_reference,
    method = excluded.method,
    status = excluded.status,
    amount = excluded.amount,
    paid_at = excluded.paid_at,
    updated_at = timezone('utc', now());

insert into public.print_bridges (
  id,
  store_id,
  bridge_id,
  reported_status,
  printer_name,
  auto_print_enabled,
  app_version,
  machine_name,
  last_error,
  connection_message,
  last_seen_at
)
values (
  'cccccccc-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111',
  'bridge-temchurros-caixa-01',
  'connected',
  'EPSON TM-T20X Receipt',
  true,
  '0.1.0',
  'CAIXA-OPERACAO-01',
  null,
  'Bridge conectado e monitorando pedidos da loja.',
  timezone('utc', now()) - interval '18 seconds'
)
on conflict (store_id, bridge_id) do update
set reported_status = excluded.reported_status,
    printer_name = excluded.printer_name,
    auto_print_enabled = excluded.auto_print_enabled,
    app_version = excluded.app_version,
    machine_name = excluded.machine_name,
    last_error = excluded.last_error,
    connection_message = excluded.connection_message,
    last_seen_at = excluded.last_seen_at,
    updated_at = timezone('utc', now());
