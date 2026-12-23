# Folga

App de controle financeiro pessoal: mostra se vai sobrar dinheiro no mês antes
de a pessoa gastar.

## Telas

- **Início**: quanto sobra no mês, quanto já foi gasto, quanto dá para gastar por
  dia, a prévia dos próximos 6 meses e as próximas contas. A visão detalhada tem
  painéis para escolher (prévia do futuro, quanto sobra, mapa das parcelas,
  gastos por categoria, termômetro das dívidas, calendário de vencimentos, quando
  o dinheiro volta e reserva), com 12 meses, 24 meses ou um ano de cada vez.
- **Gastos**: contas fixas, que entram sozinhas todo mês, e gastos do dia a dia.
- **Parcelas**: compras parceladas e financiamentos, quanto falta e quando acabam.
- **Simular**: responde se uma compra cabe, à vista ou em qualquer prazo, e mostra
  a prévia dos próximos meses com ela.
- **Importar**: lê extrato ou fatura em OFX ou CSV e deixa revisar antes de salvar.
- **Regras**: textos do extrato que já entram na categoria certa.
- **Mais**: renda, planejamento, tema e conta.

## Rodar

Crie um arquivo `.env.local` com a configuração do Firebase (projeto
`rateio-da-compra`). Ele não vai para o Git:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

```bash
npm install
npm run dev
```

Na Vercel, cadastre as mesmas quatro variáveis. Sem elas, o build para e diz
quais faltam. O endereço do site também precisa estar em Firebase >
Authentication > Settings > Authorized domains.

## Dados

- O login é com Google, no mesmo projeto do Firebase do Rateio da compra.
- Cada pessoa tem um documento, `folga/{uid}`, que só ela lê e altera. O
  Firestore limita cada documento a 1 MB, o que dá alguns milhares de gastos.
- As regras do Firestore ficam no `firestore.rules` do repositório
  `jp-sena-dev/rateio`. Publicar substitui todas as regras do projeto, então
  existe um arquivo só.
- O Firestore cobra por leitura. O app lê os dados uma vez ao abrir e os mantém
  na memória; mudanças feitas em outro aparelho aparecem ao recarregar.
- As mudanças aparecem na tela na hora e vão juntas para o Firestore 2 segundos
  depois da última, ou assim que a pessoa sai do app. Várias marcações seguidas
  custam uma leitura e uma gravação.
- Uma conta fixa pode ser uma porcentagem da renda. O valor é recalculado quando
  a renda muda; meses anteriores já pagos ficam como estavam.

## Organização

- `src/app`: páginas, cada uma com seus componentes em `_components`.
- `src/components`: componentes compartilhados, com Radix como base.
- `src/hooks`: acesso aos dados com TanStack Query e formulários com React Hook
  Form.
- `src/services`: Firebase e armazenamento do navegador.
- `src/utils`: cálculos, mudanças nos dados e validação dos campos com Zod, sem
  React nem armazenamento.
