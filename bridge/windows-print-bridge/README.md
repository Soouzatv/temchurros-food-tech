# TemChurros Print Bridge

Agente local Windows em Electron para detectar impressoras instaladas, escolher a impressora termica padrao e imprimir automaticamente pedidos ainda nao impressos da TemChurros.

## Como funciona agora

No primeiro uso, a bridge abre normalmente mesmo sem `.env`.

Fluxo recomendado:

1. Abra o programa.
2. Preencha URL do servidor, token compartilhado, store slug e intervalo de polling.
3. Salve a configuracao local.
4. Rode o teste de conexao.
5. Atualize a lista de impressoras e selecione a impressora termica.
6. Rode o teste de impressao.
7. Ative o auto print quando a operacao estiver validada.

A configuracao fica salva localmente em `bridge-config.json` dentro da pasta de dados do usuario do Windows usada pelo Electron.

## Configuracao por interface

Campos disponiveis no app:

- URL do servidor
- token compartilhado
- store slug
- intervalo de polling
- impressora padrao
- auto print ligado/desligado
- iniciar com Windows ligado/desligado

Tambem existem botoes para:

- testar conexao com o servidor
- atualizar lista de impressoras
- testar impressao

## Envs opcionais

Se quiser preconfigurar a bridge para instalacao tecnica, voce pode criar um arquivo `.env.local` dentro desta pasta:

```bash
PRINT_BRIDGE_SERVER_URL=http://localhost:3000
PRINT_BRIDGE_SHARED_TOKEN=
PRINT_BRIDGE_STORE_SLUG=temchurros
PRINT_BRIDGE_POLL_INTERVAL_MS=10000
```

Os valores do `.env` e `.env.local` passam a ser usados apenas como valor inicial/default. Depois disso, a interface pode sobrescrever tudo e salvar localmente.

## Rodar localmente

```bash
npm install
npm run start
```

## O que a bridge faz

- lista impressoras instaladas no Windows
- salva configuracao e impressora selecionada localmente
- abre em modo setup quando faltar configuracao
- valida conexao com o backend sem derrubar o app
- testa impressao termica
- reporta heartbeat para o painel admin da loja
- consulta `/api/printing/jobs`
- imprime pedidos pendentes na impressora padrao
- confirma sucesso ou falha no backend

## Como testar

1. Rode o app web da TemChurros com `PRINT_BRIDGE_SHARED_TOKEN` configurado no backend.
2. Abra a bridge.
3. Salve a configuracao inicial pela interface.
4. Clique em `Testar conexao`.
5. Atualize a lista de impressoras.
6. Selecione a impressora e clique em `Testar impressao`.
7. Ative `Auto print ativo`.
8. Gere um pedido ainda nao impresso e acompanhe a fila sendo consumida.

## Empacotar para Windows

```bash
npm run package:win
```
