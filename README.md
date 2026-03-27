# TemChurros Food Tech

Plataforma food-tech premium com Next.js App Router, Tailwind CSS, shadcn/ui e Supabase para operar vendas, catalogo e backoffice da TemChurros.

## Stack

- Next.js 16
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Supabase Auth + Postgres
- Server Actions
- next-themes
- zod
- sonner

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run auth:bootstrap-admin
```

## Estrutura principal

```text
src/
  actions/
  app/
    (site)/
    (workspace)/
    admin/login/
    auth/signout/
  components/
  features/
    auth/
    categories/
    products/
    shared/
  lib/
    auth/
    db/
    supabase/
  services/
  types/
supabase/
  migrations/
  seed.sql
```

## Envs

Preencha o arquivo `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
# alternativa compativel com deploy: NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SECRET_KEY=
# alternativa compativel com deploy: SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=
MERCADO_PAGO_ACCESS_TOKEN=
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY=
MERCADO_PAGO_WEBHOOK_SECRET=
MERCADO_PAGO_STATEMENT_DESCRIPTOR=
STORE_SECRETS_ENCRYPTION_KEY=
PRINT_BRIDGE_SHARED_TOKEN=
```

O projeto prioriza esta estrutura de chaves do Supabase:

- `NEXT_PUBLIC_SUPABASE_URL`: URL publica do projeto.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: chave publica usada no browser e no client SSR.
  Alias aceito em deploy: `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- `SUPABASE_SECRET_KEY`: chave server-only usada apenas no servidor para operacoes administrativas.
  Alias aceito em deploy: `SUPABASE_SERVICE_ROLE_KEY`.
- `NEXT_PUBLIC_APP_URL`: URL publica da aplicacao para montar o webhook do Mercado Pago.
- `MERCADO_PAGO_ACCESS_TOKEN`: access token server-side da aplicacao Mercado Pago.
- `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY`: reservada para futuras telas com SDK do Mercado Pago. O fluxo Pix atual roda server-side e nao depende dela no checkout.
- `MERCADO_PAGO_WEBHOOK_SECRET`: chave secreta do webhook configurada no painel do Mercado Pago.
- `MERCADO_PAGO_STATEMENT_DESCRIPTOR`: texto curto opcional para identificar a cobranca.
- `STORE_SECRETS_ENCRYPTION_KEY`: chave server-only usada para criptografar credenciais de pagamento salvas por loja no painel.
- `PRINT_BRIDGE_SHARED_TOKEN`: token server-only para autenticar o bridge local de impressao no endpoint de jobs e confirmacao.

`SUPABASE_SECRET_KEY` nunca deve ser importada em componentes client nem exposta no bundle do navegador.
`MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_WEBHOOK_SECRET` e `STORE_SECRETS_ENCRYPTION_KEY` tambem sao server-only.
`PRINT_BRIDGE_SHARED_TOKEN` tambem e server-only e deve ser compartilhado apenas com o computador da loja que vai rodar a bridge local.

## Setup do Supabase

1. Crie um projeto no Supabase.
2. Copie a `Project URL`, a `Publishable key` e a `Secret key` para o `.env.local`.
3. Abra o SQL Editor do Supabase.
4. Execute o arquivo `supabase/migrations/20260325160000_initial_schema.sql`.
5. Revise `supabase/seed.sql`.
6. Se quiser usar outro e-mail de admin inicial, troque `admin@temchurros.com` no seed antes de executar.
7. Execute `supabase/seed.sql`.
8. Bootstrap o primeiro admin com `npm run auth:bootstrap-admin`.
9. Se preferir, voce ainda pode criar manualmente um usuario em `Authentication > Users` com o mesmo e-mail definido em `bootstrap_admin_email`.
10. Use esse usuario para acessar `/admin/login`.

## Bootstrap do primeiro admin

Depois de aplicar schema e seed, o jeito recomendado de liberar o painel e rodar:

```bash
npm run auth:bootstrap-admin
```

O script usa `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SECRET_KEY`, cria ou atualiza o usuario admin no Supabase Auth, confirma o e-mail e garante o `profile` vinculado a `store_id` com role operacional.

Voce tambem pode customizar:

```bash
node scripts/bootstrap-admin.mjs --email=admin@temchurros.com --password=SuaSenhaForte123 --name=\"TemChurros Admin\" --store=temchurros --role=owner
```

## Estrutura do Supabase

- `src/lib/supabase/client.ts`: helper browser com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- `src/lib/supabase/server.ts`: helper SSR/App Router com cookies do Next.js.
- `src/lib/supabase/admin.ts`: helper `server-only` com `SUPABASE_SECRET_KEY`.
- `src/lib/supabase/index.ts`: barrel para imports server-side centralizados.
- `src/lib/supabase/env.ts`: validacao das envs publicas.
- `src/lib/supabase/env.server.ts`: validacao das envs server-only.

Em componentes client, importe o helper de browser diretamente de `src/lib/supabase/client.ts` para manter o boundary com os helpers server-only.

## Testar a conexao

1. Rode `npm run dev`.
2. Entre em `/admin/login` com um admin valido.
3. Abra `/admin/configuracoes`.
4. Confira os cards de ambiente e os diagnosticos `server` e `admin`.
5. Clique em `Testar conexao no browser` para validar o helper client-side com loading e feedback visual.

## O que o schema cobre

- `stores`
- `profiles`
- `categories`
- `products`
- `product_addons`
- `customers`
- `addresses`
- `orders`
- `order_items`
- `order_status_history`
- `store_settings`
- `delivery_zones`
- `coupons`
- `payments`

O schema ja inclui:

- enums de dominio
- `created_at` e `updated_at`
- foreign keys
- trigger de `updated_at`
- trigger para criar `profiles` a partir de `auth.users`
- RLS basica para leitura publica de catalogo e gestao autenticada da loja
- suporte inicial a multi-loja via `store_id`

## O que ja esta funcional

- Login administrativo em `/admin/login`
- Logout via `/auth/signout`
- Protecao do workspace (`/admin`, `/cozinha`, `/entregas`)
- Bootstrap do primeiro admin com `npm run auth:bootstrap-admin`
- Dashboard administrativo lendo dados reais da store
- CRUD de categorias em `/admin/categorias`
- CRUD de produtos em `/admin/produtos`
- Ativacao/desativacao de categorias e produtos
- Vinculo de produto com categoria
- Validacao de formularios com `zod`
- Loading state nos submits
- Toasts de sucesso e erro
- Catalogo publico em `/cardapio`
- Carrinho persistido localmente
- Checkout real com criacao de pedido
- Acompanhamento em `/acompanhar/[codigo]`
- Pagamento Pix real com Mercado Pago
- Webhook em `/api/webhooks/payment`
- Confirmacao automatica de pagamento liberando o pedido
- Bloqueio de preparo antes da confirmacao do Pix
- Filtro por status de pagamento em `/admin/pedidos`
- Sync operacional via Supabase Realtime no workspace

## Setup do Mercado Pago Pix

1. Crie uma aplicacao no painel de desenvolvedores do Mercado Pago.
2. Copie o `Access Token` da conta que vai receber os pagamentos.
3. Configure a URL publica da app em `NEXT_PUBLIC_APP_URL`.
4. Cadastre o webhook apontando para:

```text
https://seu-dominio.com/api/webhooks/payment
```

5. Copie a chave secreta do webhook para `MERCADO_PAGO_WEBHOOK_SECRET`.
6. Aplique a migration `supabase/migrations/20260325221500_pix_payments_metadata.sql`.
7. Aplique a migration `supabase/migrations/20260325233000_payments_alignment_and_realtime.sql`.
8. Rode a aplicacao com `npm run dev`.

### Credencial global x credencial por loja

- Credencial global: usa `MERCADO_PAGO_ACCESS_TOKEN` e `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY` do ambiente da plataforma.
- Credencial por loja: pode ser salva em `/admin/configuracoes` quando `STORE_SECRETS_ENCRYPTION_KEY` estiver preenchida.
- O Access Token salvo por loja fica criptografado no servidor e nao volta completo para a tela depois de salvo.

## Fluxo Pix

1. O checkout cria o pedido local no Supabase.
2. O servidor gera a cobranca Pix no Mercado Pago.
3. O projeto salva o pagamento em `public.payments`.
4. O cliente e redirecionado para `/acompanhar/[codigo]`.
5. A pagina mostra QR Code, copia e cola e status do pagamento.
6. O webhook `/api/webhooks/payment` sincroniza a cobranca.
7. Quando o Pix e pago, `payments.status` vira `paid` e `orders.status` vira `confirmed`.

## Como testar o Pix

1. Preencha as envs do Mercado Pago em `.env.local`.
2. Rode `npm run dev`.
3. Monte um carrinho em `/cardapio`.
4. Finalize o pedido em `/checkout`.
5. Abra a tela `/acompanhar/[codigo]` gerada pelo checkout.
6. Use o QR Code ou o copia e cola Pix retornado pelo Mercado Pago.
7. Confira o pedido mudando automaticamente para pago/confirmado.
8. Abra `/admin/pedidos` para validar a liberacao da operacao.

## Print Bridge local

O projeto agora inclui um bridge local separado em `bridge/windows-print-bridge`.

Fluxo esperado:

1. O app web expoe jobs pendentes em `/api/printing/jobs`.
2. A bridge local consulta os jobs com `PRINT_BRIDGE_SHARED_TOKEN`.
3. A bridge detecta impressoras do Windows, usa a impressora selecionada e imprime automaticamente.
4. Depois da impressao, a bridge confirma sucesso ou falha no backend.

Envs do app web:

```bash
PRINT_BRIDGE_SHARED_TOKEN=
```

Envs da bridge local:

```bash
PRINT_BRIDGE_SERVER_URL=http://localhost:3000
PRINT_BRIDGE_SHARED_TOKEN=
PRINT_BRIDGE_STORE_SLUG=temchurros
PRINT_BRIDGE_POLL_INTERVAL_MS=10000
```

Leia tambem:

- `bridge/windows-print-bridge/README.md`

## Proxima etapa sugerida

- habilitar retry de cobranca Pix
- ligar realtime via canal dedicado do Supabase alem do refresh automatico
- integrar cartao e split de pagamento
- adicionar upload de imagem com Supabase Storage
- evoluir roles por loja
