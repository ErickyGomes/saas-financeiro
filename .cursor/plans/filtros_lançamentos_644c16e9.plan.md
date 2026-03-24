---
name: Filtros lançamentos
overview: Estender a API `GET /transactions` com filtros opcionais por categoria e por entradas/saídas (sinal do montante), e na página Next.js adicionar UI de intervalo de datas, tipo de movimento e categoria, com `queryKey` alinhada aos filtros.
todos:
  - id: api-tx-filters
    content: "Estender list() + controller: categoryId, direction income|expense"
    status: completed
  - id: web-tx-filters-ui
    content: Barra filtros datas + tipo + categoria, queryKey, tipos TS + coluna categoria
    status: completed
isProject: false
---

# Filtros na página de lançamentos (datas, entradas/saídas, categoria)

## Estado actual

- [transactions.service.ts](E:\saas-financeiro\apps\api\src\transactions\transactions.service.ts) — `list()` já filtra por `from` / `to` (com `parseBoundary` + timezone da org) e `accountId`; **não** filtra por `categoryId` nem por sinal do valor.
- [transactions.controller.ts](E:\saas-financeiro\apps\api\src\transactions\transactions.controller.ts) — expõe `from`, `to`, `accountId` (e eventualmente `take`/`skip` se já tiver sido acrescentado no repo).
- [transactions/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\transactions\page.tsx) — lista sem filtros na UI; tipo de resposta ainda **não** inclui `category`/`account` no TypeScript (a API já faz `include: { account, category }`).
- [categories.controller.ts](E:\saas-financeiro\apps\api\src\categories\categories.controller.ts) — `GET /categories` lista categorias do tenant (id, nome, tipo) para o `<select>`.

No seed, **receitas** usam `amountCents` positivo e **despesas** negativo — alinhado com o filtro “entradas / saídas” por sinal.

## Backend (Nest + Prisma)

1. **Estender** `TransactionsService.list(organizationId, query)` com:
  - `categoryId?: string` — se definido, `where.categoryId = categoryId` (garantir que a categoria pertence ao tenant fica implícito pelo `organizationId` na transação; opcional validação extra se quiseres endurecer).
  - `direction?: 'income' | 'expense'` — se `income`, `where.amountCents = { gt: 0 }`; se `expense`, `where.amountCents = { lt: 0 }`. Omitir o parâmetro = sem filtro por sinal.
  - Combinar filtros com **AND** lógico (categoria + intervalo + direcção).
2. **Controller** — novos `@Query` opcionais, por exemplo `categoryId` (string) e `direction` (enum ou string validada com `ParseEnumPipe` / DTO pequeno) repassados ao serviço.
3. **Validação** — rejeitar `direction` inválido com **400**; `categoryId` inexistente para o tenant pode devolver lista vazia (comportamento Prisma) ou 404 só se quiseres ser explícito (MVP: lista vazia).

## Frontend (Next.js)

1. **Estado local** (ou reutilizar [stores/reporting-period.ts](E:\saas-financeiro\apps\web\src\stores\reporting-period.ts) se já existir no projeto para `fromYmd`/`toYmd` — caso contrário `useState` com default últimos 30 dias em formato `YYYY-MM-DD` para `input type="date"`).
2. **UI de filtros** (barra acima da lista, `flex flex-wrap gap-3`, classes `.input-field` / tokens existentes):
  - **De** / **Até** — dois inputs data; ao mudar, invalidar/refetch.
  - **Tipo** — `<select>`: “Todos” | “Entradas” | “Saídas” (mapeia para ausência de query, `direction=income`, `direction=expense`).
  - **Categoria** — `<select>`: “Todas” + opções de `useQuery` em `GET /categories` (mostrar `name`, valor `id`; opcional agrupar ou mostrar tipo entre parênteses).
  - Botão **“Limpar filtros”** (repor datas default, tipo todos, categoria todas).
3. **Pedido à API** — montar query string: `from`, `to`, `categoryId` (omitir se vazio), `direction` (omitir se “todos”), `take` razoável (ex. 200).
4. **TanStack Query** — `queryKey`: incluir `orgId`, `fromYmd`, `toYmd`, `direction`, `categoryId`, `take` para cache correcto.
5. **Tipos e lista** — alinhar o tipo de cada transação a `{ id, occurredAt, amountCents, currencyCode, description, reconciliationStatus, category?: { id, name, type } | null, account?: { name } | null }` e mostrar **categoria** (e opcionalmente conta) na linha quando existir.

## Verificação

- `npm run build` na API e no web.
- Teste manual: intervalo que devolve linhas; “Só entradas” / “Só saídas”; uma categoria específica; combinação dos três; limpar filtros.

## Ficheiros a tocar


| Área | Ficheiro                                                                                                                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| API  | [transactions.service.ts](E:\saas-financeiro\apps\api\src\transactions\transactions.service.ts), [transactions.controller.ts](E:\saas-financeiro\apps\api\src\transactions\transactions.controller.ts) |
| Web  | [transactions/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\transactions\page.tsx)                                                                                                              |


Opcional: extrair `TransactionsFilters` para [components/transactions-filters.tsx](E:\saas-financeiro\apps\web\src\components\transactions-filters.tsx) se a página ficar longa.