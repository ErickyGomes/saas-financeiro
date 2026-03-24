---
name: Ligar dashboard, lançamentos e relatórios
overview: Período partilhado YYYY-MM-DD; dashboard com KPIs à direita, widgets análise de custos + saúde financeira, card “Histórico de transações” (lista estilo referência com estado e montantes); atalhos entre ecrãs.
todos:
  - id: store-period
    content: Criar lib + Zustand reporting-period (default 30d, opcional sessionStorage)
    status: in_progress
  - id: period-ui
    content: Componente ReportingPeriodControls e integrar em dashboard + relatórios
    status: pending
  - id: dashboard-kpi-cards
    content: Layout 2 colunas + 3 cards direita (tendência vs período anterior, lucide)
    status: pending
  - id: dashboard-widgets-main
    content: Cards Análise de custos + Saúde financeira (barra segmentada, gauge SVG)
    status: pending
  - id: dashboard-transaction-history
    content: Card Histórico de transações (lista, presets 7d, link Ver todos)
    status: pending
  - id: wire-queries
    content: Ajustar queries summary/dre/transactions + IA e CSV para YYYY-MM-DD
    status: pending
  - id: api-take
    content: Expor take (e skip opcional) em GET /transactions no Nest
    status: pending
  - id: nav-links
    content: Atalhos dashboard → lançamentos/relatórios e copy de período visível
    status: pending
isProject: false
---

# Ligar dashboard, lançamentos e relatórios

## Situação actual


| Ecrã                                                                                      | Dados                                                                                  | Problema                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [dashboard/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\dashboard\page.tsx)       | `GET /transactions/summary` com `from`/`to` em ISO (último mês, `useMemo` só no mount) | Período isolado; não conversa com os outros ecrãs                                                                                                                                                                                                                                            |
| [transactions/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\transactions\page.tsx) | `GET /transactions?take=80` **sem** `from`/`to`                                        | Lista não corresponde ao período do dashboard/relatórios; `take` na query **não é lida** pelo [transactions.controller.ts](E:\saas-financeiro\apps\api\src\transactions\transactions.controller.ts) (só `from`, `to`, `accountId`)                                                           |
| [reports/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\reports\page.tsx)           | `GET /reports/dre` com `from`/`to` como `${date}T00:00:00.000Z`                        | O backend em [transactions.service.ts](E:\saas-financeiro\apps\api\src\transactions\transactions.service.ts) trata `YYYY-MM-DD` com **fuso da org** via `parseBoundary`; strings com `Z` caem em `new Date(iso)` (**UTC**), inconsistente com o resumo se este usar só datas “de calendário” |


```mermaid
flowchart LR
  subgraph hoje [Hoje]
    D[Dashboard range fixo ISO]
    T[Lista sem filtro de data]
    R[Relatórios UTC midnight]
  end
  subgraph alvo [Alvo]
    S[Store período YYYY-MM-DD]
    S --> D2[Summary]
    S --> T2[List transactions]
    S --> R2[DRE e CSV]
  end
```



## Abordagem

### 1. Fonte única de verdade do período (cliente)

- Novo store **Zustand**, por exemplo [apps/web/src/stores/reporting-period.ts](E:\saas-financeiro\apps\web\src\stores\reporting-period.ts):
  - Estado: `fromYmd`, `toYmd` (strings `YYYY-MM-DD`).
  - Acção: `setPeriod(fromYmd, toYmd)`.
  - Default: **últimos 30 dias** (função utilitária partilhada, ex. [apps/web/src/lib/reporting-period.ts](E:\saas-financeiro\apps\web\src\lib\reporting-period.ts)) para inicializar store e reset.
  - Opcional mas recomendado: **persist** em `sessionStorage` para manter o período ao refrescar a página.
  - Quando existir troca de organização no futuro, convém repor o período (por agora, o `organization_id` está só no `localStorage`; pode invalidar queries já feito pelo `queryKey` incluindo o id da org ou um `useEffect` ao detetar mudança — mínimo: incluir `getStoredOrganizationId()` nas `queryKey` onde ainda falte).

### 2. Componente reutilizável de período

- Extrair UI dos dois `input type="date"` + etiquetas para um componente cliente, ex. `ReportingPeriodControls`, usado em **Dashboard** e **Relatórios** (e opcionalmente um resumo só-leitura em Lançamentos com link “Alterar período” para relatórios).
  - Ao alterar datas: `setPeriod` + as queries que dependem do período refetch automaticamente pelas keys.

### 3. Alinhar chamadas à API a `YYYY-MM-DD`

- **Dashboard**: `summaryQuery` com `queryKey: ["summary", org, fromYmd, toYmd]` e URL  
`/transactions/summary?from=${fromYmd}&to=${toYmd}` (deixar de usar só ISO do `Date` no cliente).
- **Relatórios**: idem para `dre` e para [downloadReportCsv](E:\saas-financeiro\apps\web\src\lib\api.ts) — passar `**fromYmd` e `toYmd`**, não `rangeIso` com `T00:00:00.000Z`. Isto alinha DRE, CSV e resumo ao **mesmo critério de bordas** que o servidor já aplica com `parseBoundary` + timezone da org.
- **IA no dashboard** (`/ai/ask`, `postAiAskStream`): enviar o **mesmo par** `fromYmd`/`toYmd` (o serviço chama `summary` com as mesmas strings — compatível com `parseBoundary`).
- **Lançamentos**: `queryKey: ["transactions", org, fromYmd, toYmd]` e  
`GET /transactions?from=${fromYmd}&to=${toYmd}&take=200` (ou valor razoável).  
**API**: acrescentar `@Query("take")` e `@Query("skip")` opcionais no `list()` do controller e repassar ao serviço (o [transactions.service](E:\saas-financeiro\apps\api\src\transactions\transactions.service.ts) já suporta `take`/`skip`).

### 4. Dashboard: três cards da referência (coluna direita)

Inspiração: cards “Total income / Total expenses / Saved balance” — etiqueta discreta, **valor monetário grande** em `text-foreground`, e linha de **tendência** com seta + percentagem + texto do tipo “vs período anterior” (adaptar copy ao PT, ex. “face ao período anterior”).

- **Layout**: em `lg+`, grelha em duas colunas — **zona principal à esquerda** (§4.1 + §4.2) e **coluna direita fixa** (~min-w-[280px]–`max-w-sm`) com **três `.card` empilhados** (`flex flex-col gap-4`), sombras suaves e cantos ~14px (já alinhados aos tokens).
- **Métricas** (dados actuais da API, sem novo endpoint obrigatório):
  1. **Receitas** — `totalIncomeCents`; acentos verde (`text-income` / seta `TrendingUp` ou `TrendingDown` consoante variação).
  2. **Despesas** — `totalExpenseCents`; acento laranja (`text-expense`).
  3. **Saldo / resultado** — `netResultCents` (equivalente a “saved balance” da referência); verde se ≥ 0, vermelho/`text-negative` se negativo.
- **Tendência %**: segundo pedido `GET /transactions/summary` para o **período anterior com a mesma duração** (calcular `prevFromYmd` / `prevToYmd` a partir de `fromYmd`/`toYmd` em [lib/reporting-period.ts](E:\saas-financeiro\apps\web\src\lib\reporting-period.ts)). Para cada métrica: `pct = prev === 0 ? null : ((curr - prev) / prev) * 100` (usar valores em centavos; para despesas comparar montantes absolutos). Se `pct === null`, mostrar “—” ou “sem base”.
- **UI**: ícones `lucide-react` (`TrendingUp`, `TrendingDown`, `Minus`); percentagem com `tabular-nums`; texto pequeno `text-muted` para o sufixo temporal.
- **Mobile**: empilhar tudo numa coluna (ordem sugerida: período → widgets §4.1 → histórico §4.2 → KPIs direita ou KPIs primeiro conforme prioridade visual → IA), mantendo hierarquia clara.

Integração com o resto do plano: estes cards **substituem** a fila actual de três KPIs em grelha horizontal; o período vem do **mesmo store** `fromYmd`/`toYmd`.

### 4.1. Coluna principal: “Cost analysis” e “Financial health”

Dois `.card` grandes na coluna esquerda (abaixo do cabeçalho e dos `ReportingPeriodControls`), lado a lado em `md+` (`grid md:grid-cols-2 gap-4`) e empilhados em mobile. Opcional no canto superior direito de cada card: `<select>` ou botões para **presets de período** (ex. 7d / 30d / mês) que apenas chamam `setPeriod` no store (reutiliza a mesma fonte de verdade).

**Card A — Análise de custos** (copy PT: título **Análise de custos**, subtítulo **Resumo de despesas**):

- **Valor principal**: `totalExpenseCents` do `summary` (formato moeda, grande e negrito).
- **Barra horizontal segmentada**: uma única barra com `flex` ou `linear-gradient` / divs proporcionais às fatias; gradiente visual **laranja → amarelo → verde** ao longo das categorias (ordenar por % decrescente ou por valor absoluto). Categorias **só despesas**: filtrar `byCategory` onde `type === EXPENSE` (o payload do summary já inclui `type` por categoria no serviço Nest). Percentagem de cada fatia = `abs(totalCents) / somaDespesas * 100`; bucket **Outros** para o resto < 5% se houver muitas linhas.
- **Lista**: cada linha com quadrado de cor alinhado ao segmento, nome da categoria, % alinhado à direita (`tabular-nums`), como na referência.
- **Dados**: só `summary` actual; sem endpoint novo.

**Card B — Saúde financeira** (copy PT: **Saúde financeira** / **Estado actual**):

- **Valor principal em destaque**: usar `**totalIncomeCents`** do período (alinhado à ideia de “rendimento mensal” na referência) ou, se preferires ênfase no saldo, `**netResultCents`** — **escolher uma regra e documentar na UI** (recomendação: valor grande = receitas do período; o gauge reflecte taxa de poupança).
- **Tendência**: mesma lógica dos KPIs da direita (ex. variação das receitas ou do `netResult` vs período anterior) com seta + % em verde/laranja.
- **Gauge semicircular**: implementação **SVG** (arco `stroke-dasharray` / `pathLength`) ou `conic-gradient` com máscara circular cortada ao meio; preenchimento proporcional a um indicador **0–100%** definido como: `savedRate = receitas > 0 ? clamp(0, 100, round(netResult / receitas * 100)) : 0` (interpretação: “% da receita que ficou como saldo”; se `netResult` negativo, mostrar 0% ou zona vermelha curta conforme design).
- **Centro do arco**: percentagem grande + texto cinza **“Da receita do período poupa”** (ou frase equivalente em PT).
- **Rodapé**: texto pequeno `text-muted` tipo “Baseado em agregados do período seleccionado.”
- **Acessibilidade**: `aria-label` com os valores numéricos; `prefers-reduced-motion` se houver animação no gauge.

**Relação com o bloco actual “Por categoria”**: evitar duplicação — **remover ou fundir** o card/lista antigo de categorias no dashboard em favor desta **Análise de custos** (que já lista despesas com %). Manter secção separada só se ainda quiseres ver **todas** as categorias (receita+despesa); caso contrário, lista completa fica em **Relatórios**.

### 4.2. Card “Histórico de transações” (referência Transaction history)

`.card` de **largura total** na coluna principal (abaixo da grelha dos dois widgets §4.1), ocupando a mesma largura que a área esquerda do layout em `lg+` (não estreitar à metade).

- **Cabeçalho**: título **Histórico de transações**; à direita, `<select>` ou grupo de presets **7d / 30d** (e opcionalmente “Período…” que foca os `ReportingPeriodControls` acima) — ao escolher 7d ou 30d, chamar `setPeriod` no store com o intervalo correspondente (alinhado ao resto do dashboard).
- **Cabeçalho da lista**: rótulos discretos **Nome** (opcional ícone de ordenação; **ordenar no cliente** por descrição ou data ao clicar) e **Montante** alinhado à direita.
- **Linhas** (dados de `GET /transactions?from=&to=&take=` — mesma query/partilha de `queryKey` que a página Lançamentos quando possível, ou `take` menor no widget, ex. 8–15, com **“Ver todos”** → `/transactions`):
  - **Avatar**: não há logos de marcas na API MVP — usar **iniciais** da descrição (1–2 letras) ou ícone `lucide-react` (`CircleDollarSign`, `ArrowDownLeft`, etc.) dentro de um quadrado/círculo com fundo `bg-nav-active` / cor por sinal do montante.
  - **Texto principal**: `description` ou “—”.
  - **Secundário**: data formatada com **fuso da org** (`date-fns-tz`, mesma abordagem que [transactions/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\transactions\page.tsx)); reutilizar `useQuery` de org ou receber `timezone` por props.
  - **Montante**: `Intl` em centavos; prefixo `**+`** / `**-`** explícito; cor `text-income` / `text-expense` (ou `text-negative` conforme tokens).
  - **Estado**: mapear `reconciliationStatus` da API para PT: por exemplo **CLEARED** → “Efetivado” (ou “Concluído”) com estilo verde suave; **PENDING** → “Pendente” com `text-expense` ou âmbar. A referência mostra “Declined” — **não existe** no modelo actual; reservar estilo (laranja) para extensão futura ou omitir até haver campo/estado na API.
- **Tipos TS**: alinhar o tipo do cliente ao JSON real (a listagem Nest devolve `include: { account, category }` — expor opcionalmente `category?.name` como subtítulo da linha se fizer sentido).
- **Acessibilidade**: linhas como lista semântica (`<ul>` / `<li>` ou `role="list"`); contraste nos estados.

### 5. Navegação e “conexão” percetível

- No dashboard: atalhos do tipo “Ver lançamentos neste período” → `/transactions` e “Relatórios” → `/reports` (o período já está no store, não é obrigatório query string na primeira iteração).
- Opcional (fase 2): sincronizar `?from=&to=` na URL com `useSearchParams` para partilhar links; hidratar o store no mount se os parâmetros existirem.

### 6. Verificação

- `npm run build -w @saas-financeiro/web` e build da API se alterar o controller.
- Teste manual: escolher um intervalo em Relatórios, ir ao Dashboard e confirmar KPIs iguais ao bloco DRE; abrir Lançamentos e confirmar que só aparecem movimentos nesse intervalo (com fuso da org).
- Visual: três cards à direita + dois widgets principais + histórico de transações; alterar o período ou o preset 7d/30d actualiza lista e totais; “Ver todos” abre Lançamentos com o mesmo período.

## Ficheiros principais


| Ficheiro                                                                                              | Alteração                                    |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Novo `stores/reporting-period.ts`                                                                     | Estado global do período                     |
| Novo `lib/reporting-period.ts`                                                                        | Default últimos 30 dias + validação mínima   |
| Novo `components/reporting-period-controls.tsx`                                                       | Inputs de data partilhados                   |
| Novo `components/dashboard-summary-cards.tsx` (opcional)                                              | Três cards + tendência (ou inline na page)   |
| Novo `components/dashboard-cost-analysis-card.tsx`                                                    | Barra segmentada + lista despesas            |
| Novo `components/dashboard-financial-health-card.tsx`                                                 | Gauge SVG + taxa poupança + tendência        |
| Novo `components/dashboard-transaction-history-card.tsx`                                              | Lista + presets + link Ver todos             |
| [dashboard/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\dashboard\page.tsx)                   | Compor grelha, histórico, store, queries, IA |
| [transactions/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\transactions\page.tsx)             | Query com `from`/`to` + `take`               |
| [reports/page.tsx](E:\saas-financeiro\apps\web\src\app(shell)\reports\page.tsx)                       | Store + controls; DRE/CSV com YMD            |
| [transactions.controller.ts](E:\saas-financeiro\apps\api\src\transactions\transactions.controller.ts) | Query `take` (e `skip` se quiseres)          |


## Nota sobre números vs versão anterior

Ao passar de `T00:00:00.000Z` para `YYYY-MM-DD` nos relatórios, os totais podem **mudar ligeiramente** para organizações fora de UTC — passa a ser o comportamento **correcto** e alinhado com o resumo e com a lista filtrada.