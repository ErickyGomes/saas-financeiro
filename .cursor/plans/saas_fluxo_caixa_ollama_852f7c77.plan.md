---
name: SaaS Fluxo Caixa Ollama
overview: "SaaS fluxo de caixa com Ollama. Checklist no frontmatter (status) + secção markdown abaixo refletem o estado do repositório saas-financeiro."
todos:
  - id: bootstrap-repo
    content: "Monorepo (Nest+Next+llm), Prisma, multi-tenant, client_mutation_id, README expand-contract, prisma/.env dev — concluído"
    status: completed
  - id: domain-crud
    content: "FEITO: audit em mutações, anexos (register+stub URL), impersonation JWT imp+platformSupport, CRUD completo. FALTA: upload GCS assinado real, recorrência (épico)"
    status: pending
  - id: persistence-rls
    content: "FEITO: rls.sql IDs TEXT; políticas Attachment/ImportJob; docs/persistence-rls.md; teste TEST_RLS=1. FALTA: RLS ativa em prod + testes integração A/B"
    status: pending
  - id: ollama-module
    content: "FEITO: sanitizeUserText, truncateAggregatesTopN, OLLAMA_MODEL_NARRATIVE, POST /ai/ask-stream (SSE), GET /ai/flags, delimitadores. FALTA: stream crú Ollama opcional, testes injection"
    status: completed
  - id: nl-aggregates
    content: "Pipeline NL → SQL agregação → só consolidados ao LLM; guardrail vazio — concluído"
    status: completed
  - id: import-extracts
    content: "FEITO: ImportJob+API jobs, audit. FALTA: GCS upload assinado, worker stream, Ollama conc 1–2, DLQ, UI erros por linha"
    status: pending
  - id: rate-limit-api-ia
    content: "FEITO: TenantIpThrottlerGuard (IP + X-Organization-Id) + throttle /ai"
    status: completed
  - id: domain-currency
    content: "FEITO: docs/MVP_MOEDA.md, schema centavos/currency_code, gancho OFX em import. FALTA: parser OFX valida CURSYM vs org"
    status: pending
  - id: db-seed-dev
    content: "Seed ~12 meses, transferência demo, npm run db:seed — concluído (Faker opcional)"
    status: completed
  - id: observability-alerts
    content: "FEITO: Sentry API (SENTRY_DSN), docs/observability-tracing.md. FALTA: alertas Slack/Discord, Sentry browser, tracing hash sem PII"
    status: pending
  - id: design-system-ui
    content: "FEITO: tokens.css, Vitest em design-tokens. FALTA: Storybook, Vitest+RTL componentes UI, teclado documentado"
    status: pending
  - id: web-dashboard
    content: "FEITO: shell nav, dashboard resumo+IA+SSE, TanStack Query. FALTA: novo lançamento UI, conciliação, import UI, gráficos, Sentry browser"
    status: pending
  - id: web-org-settings
    content: "FEITO: /settings/org — nome, timezone, membros, convites (token dev), RBAC admin"
    status: completed
  - id: web-user-profile
    content: "FEITO: /profile — nome, senha, tema; convite outras orgs via API documentada"
    status: completed
  - id: web-reports-billing
    content: "FEITO: /reports DRE+export CSV; /billing stub com barra uso IA"
    status: completed
  - id: web-onboarding-help
    content: "FEITO: /onboarding checklist, /help resumo, Zustand+tour dismiss localStorage. FALTA: coach marks, pesquisa ajuda, artigos longos em docs/help/"
    status: pending
  - id: timezone-reports-api
    content: "FEITO: summary/list com limites YYYY-MM-DD em organization.timezone; UI transactions com date-fns-tz"
    status: completed
  - id: docker-dev
    content: "docker-compose Postgres+Redis, README Ollama, prisma/.env — concluído"
    status: completed
  - id: docs-env-obs
    content: "FEITO: README endpoints, apps/api/.env.example alargado, docs/* (moeda, RLS, observabilidade, compliance), CI GitHub Actions. FALTA: runbook alertas operacionais"
    status: pending
  - id: gcp-cloud-run
    content: "FEITO: infra/gcp/README.md checklist. FALTA: artefactos deploy real (Run, SQL, Build)"
    status: pending
  - id: feature-flags
    content: "FEITO: OrganizationFeatureOverride, GET /ai/flags, kill switch. FALTA: mais flags produto, UI Next dedicada"
    status: pending
  - id: integrations-comms
    content: "FEITO: POST /webhooks/stripe stub. FALTA: assinatura Stripe, idempotência event.id, Resend/e-mail+fila convites"
    status: pending
  - id: cache-reports
    content: "FEITO: Redis opcional (REDIS_URL), bump versão em mutação tx, cache GET /reports/dre"
    status: completed
  - id: compliance-lgpd
    content: "FEITO: stubs takeout/purge org admin, docs/compliance-retention.md. FALTA: jobs ZIP/hard delete"
    status: pending
  - id: review-agents
    content: "FEITO: AGENTS.md, .cursor/rules/*.mdc, npm run review:flows"
    status: completed
  - id: test-agents-features
    content: "FEITO: CI build+test, Jest API (smoke+RLS skip), Vitest design-tokens. FALTA: e2e Playwright, integração+mock Ollama, RTL Next"
    status: pending
isProject: false
---

## Checklist de implementação (repositório)

Referência rápida do estado face ao código em `saas-financeiro` (atualizar este bloco quando fechar tarefas).

| Estado | Significado |
| --- | --- |
| Concluído | Entregue e utilizável no fluxo atual |
| Parcial | Base implementada; falta fechar critérios do plano |
| Pendente | Ainda não iniciado ou só documentado |

| ID | Estado | Entregue / falta |
| --- | --- | --- |
| bootstrap-repo | Concluído | Workspaces, Nest API, Next web, `packages/llm`, Prisma+migrações, `client_mutation_id`, guards tenant, `prisma/.env` (DATABASE_URL, JWT, PORT), portas dev (API 3101, web 3002) |
| domain-crud | Parcial | Contas/categorias/transações, saldo inicial, `transfer_id`, soft delete, `version`, conciliação. **FEITO:** `AuditLog` em mutações, `POST /auth/impersonate` (`platformSupport` + JWT `imp`), anexos `POST /attachments/register` (URL exemplo). **Falta:** upload GCS assinado real, recorrência (épico) |
| persistence-rls | Parcial | `organization_id` em serviços; `prisma/rls.sql` (IDs TEXT; Attachment/ImportJob). `docs/persistence-rls.md`; teste com `TEST_RLS=1`. **Falta:** RLS ativa em prod + testes integração isolamento tenant |
| ollama-module | Concluído | `packages/llm` + `sanitizeUserText`, `truncateAggregatesTopN`, `OLLAMA_MODEL_NARRATIVE`, `/ai/health`, `ask`, `suggest-category`, `POST /ai/ask-stream` (SSE), `GET /ai/flags`, delimitadores, kill switch, throttle. **Falta (opc.):** stream directo do Ollama; testes regressão injection |
| nl-aggregates | Concluído | Agregados SQL antes do LLM; sem dados não chama Ollama |
| import-extracts | Parcial | Modelo `ImportJob`, `POST/GET /imports/jobs`, audit. **Falta:** upload bucket assinado, worker+stream, Ollama conc 1–2, DLQ, UI erros por linha |
| rate-limit-api-ia | Concluído | `TenantIpThrottlerGuard`: chave **IP + `X-Organization-Id`**; rotas `/ai` com `@Throttle` |
| domain-currency | Parcial | Schema centavos/`currency_code`; `docs/MVP_MOEDA.md`; gancho comentado OFX em import. **Falta:** parser OFX com validação CURSYM vs org |
| db-seed-dev | Concluído | `prisma/seed.ts`, ~12 meses, README |
| observability-alerts | Parcial | API: `SENTRY_DSN` em `main.ts`; `docs/observability-tracing.md`. **Falta:** alertas Slack/Discord, Sentry browser, tracing hash sem PII |
| design-system-ui | Parcial | `packages/design-tokens` + **Vitest** (`tokens.css`). **Falta:** Storybook, Vitest+RTL em componentes, teclado |
| web-dashboard | Parcial | Login RHF+Zod, `(shell)` com nav, dashboard resumo+IA+**SSE**, Query, `error.tsx`. **Falta:** novo lançamento, conciliação, import, gráficos, Sentry browser |
| web-org-settings | Concluído | `/settings/org`: nome, timezone, membros, convites (token dev), RBAC admin |
| web-user-profile | Concluído | `/profile`: nome, senha, tema; aceitar convite outras orgs via API |
| web-reports-billing | Concluído | `/reports`: DRE + CSV; `/billing`: stub + barra uso IA |
| web-onboarding-help | Parcial | `/onboarding` + `/help`; Zustand + “não mostrar tour” (`localStorage`). **Falta:** coach marks, pesquisa na ajuda, artigos longos em `docs/help/` |
| timezone-reports-api | Concluído | `summary`/`list` com datas `YYYY-MM-DD` no fuso `organization.timezone`; lista lançamentos com **date-fns-tz** na UI |
| docker-dev | Concluído | `docker-compose.yml`, Postgres 55432, Redis |
| docs-env-obs | Parcial | README (endpoints), `apps/api/.env.example`, `docs/*`, `.github/workflows/ci.yml`. **Falta:** runbook alertas operacionais |
| gcp-cloud-run | Parcial | `infra/gcp/README.md` (checklist). **Falta:** pipelines e deploy real |
| feature-flags | Parcial | `FeatureFlag` + `OrganizationFeatureOverride`; `GET /ai/flags`. **Falta:** mais flags produto; consumo dedicado no Next |
| integrations-comms | Parcial | `POST /webhooks/stripe` (stub). **Falta:** validação assinatura, idempotência, e-mail (Resend/SendGrid) + fila |
| cache-reports | Concluído | Redis opcional (`REDIS_URL`); invalidação por versão ao mutar lançamentos; cache `GET /reports/dre` |
| compliance-lgpd | Parcial | Stubs `POST` takeout/purge (admin org); `docs/compliance-retention.md`. **Falta:** jobs ZIP / hard delete |
| review-agents | Concluído | `AGENTS.md`, `.cursor/rules/*.mdc`, `npm run review:flows` |
| test-agents-features | Parcial | CI (build+`npm test`), Jest API (smoke + RLS skipped), Vitest design-tokens. **Falta:** e2e Playwright, integração+mock Ollama, RTL Next |

---

# Análise do Post IA + plano: SaaS fluxo de caixa com Ollama

## 1. Análise crítica da aplicação atual ([post_ia](E:\post_ia))

### Pontos fortes (reutilizáveis como referência)

- **Monorepo npm workspaces** com apps NestJS e frontend Next.js, pacotes compartilhados em [packages/](E:\post_ia\packages) — bom para contratos, utilitários de LLM e design tokens.
- **Separação por contexto** documentada em [docs/architecture/domains-and-events.md](E:\post_ia\docs\architecture\domains-and-events.md) (auth, content, generation, quality, publishing) e **eventos versionados** com envelope comum (`eventId`, `correlationId`, etc.).
- **Roteamento de LLM** centralizado em [packages/core/src/llm-routing.ts](E:\post_ia\packages\core\src\llm-routing.ts): provedores `openai` | `ollama` | `free`, retries, **precheck** em `GET /api/tags`, timeouts configuráveis (`OLLAMA_REQUEST_TIMEOUT_MS`, `OLLAMA_NUM_PREDICT`), logs estruturados — maduro para desenvolvimento local e produção com Ollama.
- **Infra e runbooks** (Terraform, Cloud Build, variáveis em [README.md](E:\post_ia\README.md)) — útil se o novo produto for para GCP.
- **Auth JWT** dedicado ([apps/auth-service](E:\post_ia\apps\auth-service)) e gateway HTTP — padrão claro para separar autenticação da negócio.

### Limitações / avisos para um SaaS novo

- **Domínio acoplado a artigos e WordPress**: pipeline de jobs (`article.*`), workers assíncronos e publisher não se transferem para fluxo de caixa; só os **padrões** (eventos, filas) se aplicam se você precisar de processamento pesado depois.
- **Persistência local NeDB** (mencionada no README para jobs) — para SaaS multi-tenant costuma ser preferível **PostgreSQL** (ou outro SQL) com isolamento por `organization_id` / RLS desde o início.
- **Microserviços desde o dia zero** aumentam custo operacional; o Post IA justifica isso por geração/qualidade/publicação em paralelo. Para fluxo de caixa + IA, um **monólito modular** ou **API única** costuma bastar no MVP, escalando depois.
- **Multi-tenant SaaS** (organizações, faturação, limites de plano) não aparece como conceito de primeira classe na documentação lida — o novo projeto precisa modelar isso explicitamente.

---

## 2. Visão do produto: SaaS de fluxo de caixa com IA (Ollama)

### Escopo de negócio sugerido (MVP)

- **Organização (tenant)** com utilizadores e papéis (ex.: admin, editor, leitor); **configuração da org** (nome, fuso, membros/convites) e **perfil do utilizador** (dados pessoais, senha, preferências) — ver [2.5](#25-fluxo-de-telas-mapa-mvp).
- **Relatórios / extratos** (DRE simplificado, tabelas por categoria, export pesado) em área dedicada além do dashboard.
- **Faturamento**: slot de navegação e UI mínima no MVP (plano único/beta); integração Stripe em fase posterior — ver tabela em [2.5](#25-fluxo-de-telas-mapa-mvp).
- **Contas** e **categorias** (receita/despesa); **saldo inicial** por conta numa **data de corte** acordada (base para saldo acumulado no dashboard) — ver [3.6](#36-saldo-inicial-e-saldos-acumulados).
- **Moeda e valores**: documentar no MVP se o produto assume **moeda única** (ex.: BRL) ou **multi-moeda**; persistência em **centavos** e `currency_code` — ver [3.10](#310-moeda-e-valores-monetários).
- **Adiado para v2 (épico)**: **centros de custo**, **tags** e **projetos** (cruzamentos tipo categoria “Software” + projeto “Alpha” ou departamento “Marketing”). Fora do escopo MVP; a modelagem deve **permitir evolução** com tabelas associativas sem refatoração pesada do núcleo de lançamentos — ver nota em [3](#3-camada-de-persistência-e-multi-tenancy-blindagem-mvp).
- **Transferências entre contas** (ex.: corrente → poupança): movimento **neutro no resultado** (DRE), sem duplicar como receita/despesa; tipicamente **duas pernas** ligadas por `transfer_id` — ver [3.7](#37-transferências-entre-contas).
- **Lançamentos** (entradas/saídas, datas, valores, conta, categoria, descrição); **recorrência / parcelamento** como épico com decisão de modelagem explícita — ver [3.8](#38-recorrência-e-parcelamento-épico).
- **Anexos** (PDF/foto de comprovante) por lançamento, em **GCS** com prefixo separado dos ficheiros de import — ver [3.9](#39-anexos-de-lançamentos).
- **Estado de conciliação**: cada lançamento (ou linha importada) com status **Pendente** vs **Efetivado** (ou equivalente), para separar previsão do fluxo da confirmação após conciliação bancária.
- **Importação de extratos**: **OFX e/ou CSV** no MVP — forte impacto em retenção; pipeline de import pode ser síncrono para ficheiros pequenos e assíncrono (fila) para volumes maiores.
- **Dashboard**: saldo por período, série temporal simples, export CSV.
- **Tutorial e ajuda ao utilizador** (primeira vez e revisão): ver [2.7](#27-tutorial-ajuda-e-revisão) — centro de ajuda, tours opcionais e dúvidas sem depender só do suporte.
- **IA (Ollama)** — ver secções [2.1](#21-módulo-de-ia-performance-e-normalização) e [2.2](#22-perguntas-em-linguagem-natural-e-janela-de-contexto).

### Onde corre o Ollama

- **Desenvolvimento (com Docker)**: ver [secção 10](#10-desenvolvimento-local-com-docker) — tipicamente Ollama no **host** (Windows) e API em container com `OLLAMA_BASE_URL=http://host.docker.internal:11434`, ou serviço Ollama no Compose se preferir (atenção a GPU/CPU no Windows).
- **Produção (GCP / Cloud Run)**: serviço HTTP acessível pela API (ver [secção 11](#11-deploy-no-google-cloud-platform-cloud-run)); clientes finais não instalam Ollama; timeouts e precheck como no `llm-routing.ts`.

### 2.1 Módulo de IA: performance e normalização

- **Saída estruturada (JSON)** para categorização e metadados, com validação (Zod) — previsível e testável.
- **Normalização de categorias**: a IA pode devolver um rótulo livre (ex.: `"Alimentação"`). O fluxo obrigatório:
  1. Carregar o **catálogo de categorias do tenant** (IDs + nomes + sinónimos opcionais).
  2. **Mapear** sugestão → categoria existente (match exato, fuzzy ou segunda chamada LLM só com a lista de nomes — lista curta).
  3. Se não houver match e a política do produto permitir, **criar** categoria nova (com confirmação no UI no MVP) ou pedir ao utilizador para escolher.
- **Gargalo de latência**: para não bloquear a UI em cada tecla, sugerir categoria **on blur** ou botão “Sugerir”; imports em lote podem usar fila.
- **Resumo em linguagem natural (período)**: além da resposta completa no fim, prever **Server-Sent Events (SSE)** no NestJS (endpoint que consome stream do Ollama se usar API de geração com `stream: true`, ou chunking legível) para o dashboard mostrar texto a aparecer — melhora a percepção de performance quando o Ollama corre sem GPU.

#### Modelos Ollama, custo em RAM e cold start (GCP)

- **Dois perfis** (documentar no `.env` / Secret Manager): por exemplo `OLLAMA_MODEL_STRUCTURE` (JSON/categorização — modelos menores e rápidos: Phi-3, Llama 3.2 3B, etc.) vs `OLLAMA_MODEL_NARRATIVE` (resumos/redação — modelo maior se a qualidade exigir). Evita carregar só um modelo gigante para tudo.
- **Imagem/container**: listar no README quais pesos são **pull** no build ou em init (custo de disco e memória no Cloud Run).
- **Cold start**: serviço Ollama em Cloud Run com imagem pesada pode levar **minutos** a ficar pronto se `min_instances=0`. Para UX aceitável, considerar **min-instances = 1** (ou sempre ligado noutro runtime) — **impacto de custo fixo mensal** deve constar no business case; alternativa: fila assíncrona para tarefas IA não interativas.

#### Limite de contexto (fallback)

- Se, mesmo após agregação SQL, o payload consolidado **ainda** exceder o orçamento de tokens (muitas categorias, DRE hiper-granular): **truncagem ordenada** (top-N categorias + “outros”), **segunda passagem** de sumarização numérica sem LLM, ou **chunking** em blocos com fusão — nunca falhar silenciosamente; log com `correlation_id`.

### 2.2 Perguntas em linguagem natural e janela de contexto

- **Nunca** enviar todos os lançamentos brutos ao modelo para perguntas do tipo “Quanto gastei com X?”.
- **Pipeline obrigatório**:
  1. **Interpretação leve** (opcional): extrair intenção, intervalo de datas e filtros (categoria, conta, texto) — pode ser regra + LLM pequeno ou só LLM com saída JSON estrita.
  2. **Data fetching no Postgres**: executar **agregações SQL** (SUM, COUNT, GROUP BY período/categoria) **sempre filtradas por `organization_id`**.
  3. Enviar ao Ollama apenas um **pacote consolidado** (totais, percentagens, top categorias) para **redação** da resposta em linguagem natural.
- **Guardrail (sem dados)**: se o passo 2 devolver **zero linhas** ou totais vazios, **não chamar Ollama** — responder de imediato com mensagem padronizada (ex.: “Não há lançamentos neste período”) e opcionalmente sugestão de ajustar filtros.
- Isto mantém o prompt pequeno, barato e seguro contra vazamento por volume de dados.
- **Prompt injection**: o texto do utilizador é **livre** — tratar como conteúdo não confiável. Na camada de IA: **sanitização** (comprimento máximo, strip de padrões óbvios se necessário), **instruções do sistema** que proíbem obedecer a “ignore instruções”, e **delimitadores explícitos** no template (ex.: bloco `USER_QUESTION` / triple quotes) para separar pergunta do resto do prompt. Nunca concatenar input cru sem delimitação. Ver [5.1](#51-ia-e-prompt-injection).

### 2.3 IA em importação de extratos

- Após parse OFX/CSV, descrições de banco costumam ser ruidosas; a IA pode **sugerir categoria** e **nome legível** linha a linha ou em batch limitado (com as mesmas regras de normalização de categorias).
- **Ficheiros grandes e Cloud Run**: não fazer parse de CSV gigante **na memória do mesmo request** da API — risco de OOM e timeout. Fluxo alvo: [4.1](#41-uploads-object-storage-e-processamento-fora-do-request).
- Batch grande → **worker + fila**; falhas repetidas → [4.2](#42-filas-retries-e-dead-letter-dlq).

### 2.4 Experiência de interface: mobile-first, design system, SPA, RUI

- **Mobile-first**: layouts e tipografia definidos primeiro para viewport estreita; breakpoints para tablet/desktop (navegação pode evoluir de bottom bar / drawer para sidebar).
- **Design system**: pacote monorepo `packages/design-tokens` (ou nome equivalente) com **tokens** (cor, espaço, raio, sombra, duração de motion) e **componentes primitivos** reutilizáveis (botão, input, lista, cartão, skeleton, toast). Alinhar com o padrão do Post IA em [packages/design-tokens](E:\post_ia\packages\design-tokens).
- **SPA (Single Page Application)**: Next.js App Router com **transições de rota no cliente** sem recarregar o documento inteiro; **shell persistente** (cabeçalho, navegação, contexto de organização) e dados via API + **TanStack Query** (estado assíncrono/cache) — ver também estado síncrono UI em [2.10](#210-estado-global-no-cliente-tanstack-query--zustand--context). SSR só onde fizer sentido (SEO inicial, auth callback); núcleo autenticado comporta-se como aplicação de página única.
- **Rich User Interface (RUI)**: hierarquia visual clara em dashboards financeiros (totais, gráficos simples, listas densas legíveis); empty states ilustrados; **formulários** com padrão definido em [2.8](#28-formulários-máscaras-e-validação-react) (performance e validação); **formatação** monetária/data em [2.9](#29-formatação-financeira-e-datas-no-cliente-intl-e-hidratação); tabelas responsivas (cartões em mobile, tabela em desktop).
- **Microinterações**: feedback tátil/hover em botões e linhas; **animações curtas** (entrada de listas, toggle de conciliação) usando tokens de motion; **reduced motion** respeitando `prefers-reduced-motion`.
- **Feedback de status** (obrigatório em todo fluxo crítico):
  - **Loading**: skeletons ou spinners contextuais (não bloquear a shell inteira sem necessidade); botões com estado `pending`.
  - **Sucesso / erro**: toasts ou banners com mensagens acionáveis; erros de rede com retry.
  - **Operações longas** (IA, import): progresso indeterminado ou passos; **SSE** do resumo com texto a surgir e indicador “a gerar…”.
  - **Optimistic UI** opcional em ações rápidas (ex.: marcar efetivado), com reversão se a API falhar.

### 2.5 Fluxo de telas (mapa MVP)

**Navegação**: no mobile, manter **3–5 destinos** na barra principal (ex.: Início, Lançamentos, Mais). Colocar **Config. organização**, **Relatórios**, **Perfil** e **Faturamento** em **Mais**, menu lateral ou avatar — para não poluir a barra mas **não omitir** (evita refatoração de layout no pós-MVP). Alinhar **fuso da organização** com [3.3](#33-fuso-horário-e-datas-crítico-em-saas-financeiro).

```mermaid
flowchart TD
  subgraph authFlow [Autenticacao]
    Login[Login]
    Register[Registo convite opcional]
  end
  subgraph appCore [Nucleo financeiro]
    Home[Dashboard Resumo]
    TxList[Lista lancamentos]
    TxNew[Novo ou editar lancamento]
    Reconcile[Conciliacao pendente]
    Import[Importar extrato]
    Categories[Categorias e contas]
    AskIA[Pergunta NL]
    Reports[Relatorios e extratos]
  end
  subgraph appTenant [Gestao multi-tenant]
    OrgSettings[Config organizacao]
    Billing[Faturamento plano]
  end
  subgraph appUser [Conta pessoal]
    UserProfile[Perfil e preferencias]
    HelpCenter[Centro ajuda e tutoriais]
  end
  Login --> Home
  Register --> Home
  Home --> TxList
  Home --> AskIA
  Home --> Reports
  TxList --> TxNew
  TxList --> Reconcile
  Home --> Import
  Home --> Categories
  Home --> OrgSettings
  Home --> UserProfile
  Home --> Billing
  Home --> HelpCenter
  UserProfile --> HelpCenter
  OrgSettings --> UserProfile
```




| Tela                      | Função principal                                                                                                                                                                  | Feedback de estado                                                                                                                                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login / sessão            | Autenticação; escolha de organização se multi-org                                                                                                                                 | Erro credenciais; sessão expirada                                                                                                                                                                                             |
| Dashboard                 | Saldo período, atalhos, resumo IA (SSE)                                                                                                                                           | Skeleton gráficos; stream do resumo                                                                                                                                                                                           |
| Lançamentos               | Lista filtrável; Pendente vs Efetivado                                                                                                                                            | Pull-to-refresh; infinite scroll ou paginação                                                                                                                                                                                 |
| Novo lançamento           | Valor, data, conta, categoria, sugestão IA                                                                                                                                        | Loading “Sugerir categoria”; validação inline                                                                                                                                                                                 |
| Conciliação               | Filtrar pendentes; ações em massa                                                                                                                                                 | Confirmação; undo/toast                                                                                                                                                                                                       |
| Importar                  | Upload (storage assinado); pré-visualização; job                                                                                                                                  | Progresso; erros por linha; falhas em [4.2](#42-filas-retries-e-dead-letter-dlq)                                                                                                                                              |
| Categorias / contas       | CRUD; ordem; cores                                                                                                                                                                | Estado `pending` no guardar                                                                                                                                                                                                   |
| Pergunta NL               | Texto livre → resposta formatada                                                                                                                                                  | Loading; timeout Ollama; agregação vazia                                                                                                                                                                                      |
| **Config. organização**   | Nome da empresa; **fuso horário padrão** ([3.3](#33-fuso-horário-e-datas-crítico-em-saas-financeiro)); **membros**: convites e-mail, papéis (admin/editor/leitor), remover acesso | Lista com estado **convite pendente** vs **ativo**; loading no envio de convite; **modal** de confirmação na remoção                                                                                                          |
| **Perfil do utilizador**  | Nome; **alterar senha**; preferências (tema claro/escuro; idioma se existir); **aceitar convites** para outras orgs                                                               | Indicador de força de senha; toast ao guardar; erros de validação inline                                                                                                                                                      |
| **Relatórios / extratos** | Vista “fria” para contabilidade: **DRE simplificado**; totais por **categoria** em tabela (sem limite de lista de TxList); **export pesado** (CSV/Excel período longo, ex. ano)   | Filtros de data complexos; **skeleton na tabela inteira** em loads longos; toast **“Download iniciado”** / fila assíncrona se o export for job                                                                                |
| **Faturamento (Billing)** | *Opcional dia 0* (plano único/beta): **prever slot na navegação** para não quebrar layout depois                                                                                  | Limites de uso (ex.: **requisições IA no mês**); plano atual; botão **Upgrade** → Stripe Customer Portal (ou placeholder); **barra de progresso** (ex.: 80/100 prompts); **tag** de estado (Ativa / Inadimplente / Cancelada) |
| **Ajuda / Tutorial**      | **Centro de ajuda** com artigos curtos (import, conciliação, DRE, IA, fuso, moeda); **rever tutorial** por ecrã ou fluxo; atalho global (ícone `?` ou item em **Mais**)           | Primeira visita: oferta de **tour** ou checklist (coordenado com [2.6](#26-onboarding-e-primeiro-uso-first-mile)); opção **“Não mostrar de novo”** persistida no perfil; pesquisa na ajuda; links para FAQ ou documentação estática versionada |


### 2.6 Onboarding e primeiro uso (“first mile”)

- **Problema**: saltar direto para Dashboard/listas com **conta vazia** gera frustração e IA sem contexto.
- **Fluxo guiado inicial** (wizard ou checklist): (1) criar **primeira conta** financeira; (2) definir **saldo inicial** e data; (3) opcional primeiro **import OFX/CSV** ou primeiro **lançamento manual**; (4) redirecionar ao dashboard com **empty states** úteis se ainda não houver dados.
- **Empty states** e cópia orientada à ação em todas as telas críticas [2.5](#25-fluxo-de-telas-mapa-mvp).
- Complementar com **tutorial e centro de ajuda** reaberto a qualquer momento — ver [2.7](#27-tutorial-ajuda-e-revisão).

As revisões deste fluxo pelos **agentes** estão descritas na [secção 13](#13-agentes-de-revisão-de-fluxo).

### 2.7 Tutorial, ajuda e revisão

Objetivo: o utilizador **não depender só da memória** nem do suporte humano na primeira utilização e quando tiver **dúvidas pontuais** (ex.: “como importar OFX?”, “o que é Pendente vs Efetivado?”).

- **Distinção em relação ao [2.6](#26-onboarding-e-primeiro-uso-first-mile)**: o onboarding é o **fluxo guiado inicial** (dados mínimos para o produto fazer sentido); o tutorial/ajuda é **documentação e orientação reutilizável** — acessível **sempre**, não só no primeiro login.
- **Primeira vez**:
  - Após registo ou primeiro acesso à org: convite explícito a **“Fazer um tour”** (coach marks / passos sobrepostos) ou **checklist** alinhada ao wizard do [2.6](#26-onboarding-e-primeiro-uso-first-mile).
  - Respeitar **acessibilidade** (fechar tour com teclado, `prefers-reduced-motion` em animações de destaque).
- **Revisão e dúvidas**:
  - **Centro de ajuda** (rota dedicada ou painel): artigos curtos por tema — contas e saldo inicial, categorias, lançamentos, transferências, import OFX/CSV, conciliação, relatórios/DRE, pergunta em NL, limites de IA, fuso ([3.3](#33-fuso-horário-e-datas-crítico-em-saas-financeiro)), moeda ([3.10](#310-moeda-e-valores-monetários)).
  - **Ajuda contextual**: botão **“?”** ou “Como funciona isto?” na própria tela (modal ou painel lateral) com o mesmo conteúdo resumido ou link para o artigo completo.
  - **Pesquisa** no centro de ajuda (filtro por palavra-chave).
- **Preferências do utilizador**: guardar **“não voltar a mostrar o tour”** (e opcionalmente **“repor tutoriais”** em [Perfil](#25-fluxo-de-telas-mapa-mvp)) para quem quiser rever tudo.
- **Conteúdo**: preferir **texto versionado no repo** (Markdown em `docs/help/` ou CMS estático) para PRs alinharem cópia com releases; opcional vídeo ou links externos.
- **MVP enxuto**: pode começar com **poucos artigos** + tour só no Dashboard e Import; expandir por iteração.

### 2.8 Formulários, máscaras e validação (React)

- **Problema**: lançamentos exigem **entrada intensiva**; estado local “naive” em React por campo pode causar **re-renders** excessivos e bugs em formulários longos.
- **Formulários**: adotar **React Hook Form** (ou equivalente com subscrição por campo) para **minimizar re-renders** a cada tecla; integrar **Zod** no cliente com **os mesmos schemas** (ou subset derivado) que o backend usa — uma única fonte de verdade para regras de validação alinhadas à API.
- **Máscaras monetárias**: usar biblioteca adequada (ex.: **react-number-format** / `NumericFormat`) para o utilizador digitar de forma natural enquanto a UI mostra separadores corretos; o valor submetido à API deve ser **inteiro em centavos** (consistente com [3.10](#310-moeda-e-valores-monetários)), sem floats no wire.
- **Datas**: **DatePicker** e inputs de data **estritamente controlados**; validar com Zod antes do envio; evitar strings ambíguas (`dd/mm/yyyy` vs ISO) sem normalização explícita.

### 2.9 Formatação financeira e datas no cliente (Intl e hidratação)

- **Moeda (apresentação)**: documentar uso de **`Intl.NumberFormat`** (ou wrapper) com `style: 'currency'` e `currency` obtido do **`currency_code`** devolvido pela API — o valor `15050` (centavos) deve renderizar como **R$ 150,50** (ou formato adequado a multi-moeda quando existir).
- **Hidratação (Next.js)**: SSR + cliente com relógios/fusos diferentes pode causar **mismatch de hidratação** se datas forem formatadas no servidor num fuso e no cliente noutro.
- **Regra de produto**: formatar datas para exibição usando **sempre o fuso da organização** ([3.3](#33-fuso-horário-e-datas-crítico-em-saas-financeiro)), não só o fuso local do dispositivo — bibliotecas **date-fns** (+ `date-fns-tz`) ou **Day.js** (+ timezone) no frontend, alinhadas ao contrato da API (instantes em ISO / UTC).
- **Padrão técnico**: onde necessário, renderizar datas sensíveis a fuso **só no cliente** (`useEffect` / `suppressHydrationWarning` pontual) ou passar **string já normalizada** pela API para o primeiro paint, documentando a escolha no repo.

### 2.10 Estado global no cliente (TanStack Query + Zustand / Context)

- **TanStack Query**: estado **assíncrono** (dados da API, cache, invalidação, refetch) — já referido em [2.4](#24-experiencia-de-interface-mobile-first-design-system-spa-rui).
- **Estado síncrono de UI**: `organization_id` ativo, **tema** (claro/escuro), **sidebar** aberta/fechada, preferências de layout — devem estar acessíveis sem **prop drilling** excessivo.
- **Solução**: **React Context** para perfil/tenant/tema **ou** **Zustand** (ou ambos com fronteiras claras: Context para auth/tenant, Zustand para UI efémera); documentar **SessionStore** / **OrgContext** no monorepo.
- **Sincronização**: após troca de organização, invalidar queries TanStack afetas ao tenant anterior.

### 2.11 Resiliência de UI, error boundaries e Sentry no browser

- **Problema**: o backend pode ter DLQ e Sentry, mas o frontend não pode cair numa **tela branca** se um gráfico ou cartão falhar.
- **Next.js App Router**: implementar **`error.tsx`** por segmento de rota e opcionalmente **`global-error.tsx`**; erros localizados (ex.: widget do dashboard) devem usar **Error Boundary** React para mostrar **fallback** (“Erro ao carregar gráfico”) mantendo **shell** e navegação.
- **Sentry (browser)**: configurar **SDK no cliente** para capturar exceções de renderização e erros JS não tratados — complementa [6.3](#63-alertas-e-erros-em-tempo-real) no servidor; atenção a **PII** (amostragem, filtros).

### 2.12 Navegação por teclado e produtividade (power users)

- Além de contraste e leitores de ecrã ([2.4](#24-experiencia-de-interface-mobile-first-design-system-spa-rui)), priorizar **B2B de uso diário**: ordem de **Tab** lógica em listas de **conciliação**, formulários de **novo lançamento** e grelhas densas.
- **Atalhos** documentados (ex.: **Ctrl/Cmd + Enter** para submeter lançamento, atalhos para guardar/fechar) onde não colidam com o browser; indicar no UI (“Dicas de teclado”) de forma opcional.
- Evitar **armadilhas de foco** em modais e drawers; testar fluxo só com teclado em rotas críticas.

### 2.13 Storybook e testes de componentes com Vitest e RTL

- **Gap**: e2e (Playwright) é **lento e frágil** para iterar em componentes visuais.
- **Storybook**: adotar no pacote **design-tokens / UI** para **documentação viva**, estados (loading, erro, vazio) e **isolamento** de DatePicker, inputs monetários, gráficos.
- **Testes**: **Vitest** + **React Testing Library** nos componentes puros — validar comportamento e acessibilidade **antes** da integração na página Next.js; CI pode correr estes testes em paralelo aos e2e reduzidos.

---

## 3. Camada de persistência e multi-tenancy (blindagem MVP)

### Estratégia de isolamento

- **Camada de aplicação**: todas as queries de negócio com `WHERE organization_id = :tenant` (ou equivalente via repositório scoped). Guards Nest que injetam `tenantId` a partir do JWT.
- **Camada de base de dados (defesa em profundidade)**: para SaaS financeiro, **Row-Level Security (RLS)** no PostgreSQL é recomendado: políticas que restringem linhas ao `organization_id` da sessão (variável de sessão `app.current_organization_id` definida após autenticação, ou uso nativo do Supabase com `auth.uid()` mapeado para organização).
- **Decisão documentada no repo**: “Supabase com RLS” vs “Postgres gerido + RLS manual” — ambos válidos; o importante é **não** depender só da aplicação para dados sensíveis.
- **Testes**: casos que provam que um token do tenant A **não** lê linhas do tenant B mesmo com bug num `findMany` sem filtro (RLS bloqueia).
- **Extensibilidade (sem implementar v2 no MVP)**: prever que **centros de custo / tags / projetos** poderão virar tabelas associativas (ex.: `transaction_tags`, `cost_centers`, relações N:N com lançamentos) — o [escopo MVP](#escopo-de-negócio-sugerido-mvp) não as inclui; evitar decisões de schema que **impeçam** esse cruzamento depois.

### Idempotência em lançamentos

- Incluir `**client_mutation_id`** (UUID enviado pelo cliente) ou header **Idempotency-Key** em `POST` de criação/atualização de lançamentos e importações.
- Tabela ou índice único `(organization_id, client_mutation_id)`; em retry de rede, o servidor devolve o mesmo recurso já criado em vez de duplicar.
- Extensível a jobs de import (idempotência por ficheiro + hash opcional).

### 3.3 Fuso horário e datas (crítico em SaaS financeiro)

- **Problema**: um lançamento “31 às 23:00” no Brasil, se interpretado só em **UTC** sem contexto, pode cair no **dia 1** do mês seguinte em relatórios agrupados por dia.
- **Base de dados**: usar `**TIMESTAMPTZ`** (PostgreSQL) para instantes; armazenar sempre o instante correto em UTC internamente.
- **Produto**: definir **fuso por tenant** (`organization.timezone`, ex. `America/Sao_Paulo`) e/ou preferência por utilizador quando fizer sentido.
- **API + relatórios**: agregações por dia/semana/mês devem usar a **zona acordada** (biblioteca tipo `date-fns-tz` / `Luxon` no servidor) ao agrupar; o frontend envia intervalos em ISO e exibe no fuso do utilizador.
- **Frontend**: formatação e hidratação de datas no Next.js — ver [2.9](#29-formatação-financeira-e-datas-no-cliente-intl-e-hidratação).
- **Testes**: casos limite virada de mês/dia com timezone fixado em fixtures.

### 3.4 Soft delete e trilha de auditoria

- **Soft delete**: em entidades financeiras sensíveis (lançamentos, categorias, contas), preferir `deleted_at` (nullable timestamp) em vez de **hard delete**, para não quebrar histórico de conciliação e relatórios passados.
- **Queries**: filtrar `WHERE deleted_at IS NULL` por defeito nos repositórios; RLS pode incluir política coerente.
- **Audit log** (ideal no MVP ou logo a seguir): tabela `audit_logs` com `organization_id`, `actor_user_id`, `entity_type`, `entity_id`, `action`, `occurred_at`, **payload anterior** (JSON parcial ou diff) — essencial para ações de admin/editor e investigação.

### 3.5 Concorrência (optimistic locking)

- Vários utilizadores (ex.: admin e editor) podem editar o **mesmo lançamento** em simultâneo.
- Coluna `**version`** (inteiro, incrementado a cada update bem-sucedido) na tabela de lançamentos (e noutras entidades críticas se necessário).
- **Contrato API**: `PUT`/`PATCH` envia `version` esperada; se não coincidir com a base, responder **409 Conflict** com corpo claro para o frontend refetch e reapresentar dados.

### 3.6 Saldo inicial e saldos acumulados

- Cada **conta** deve poder registar um **saldo inicial** associado a uma **data de referência** (início de uso do sistema ou migração).
- O **saldo exibido** no dashboard = saldo inicial + soma de lançamentos (e transferências) até à data considerada, no fuso [3.3](#33-fuso-horário-e-datas-crítico-em-saas-financeiro).
- Modelagem típica: colunas em `accounts` (`opening_balance`, `opening_balance_at`) ou tabela de eventos de “ajuste de saldo” — documentar escolha no repositório.

### 3.7 Transferências entre contas

- Transferência **não** é receita nem despesa no DRE: é movimento entre ativos (contas).
- Implementação comum: **duas linhas** de lançamento com montantes opostos (débito/crédito) e o mesmo `**transfer_id`** (UUID), excluídas da agregação de resultado ou marcadas com tipo `transfer`.
- Garantir que totais por categoria e DRE **não duplicam** o efeito no “resultado”.

### 3.8 Recorrência e parcelamento (épico)

- **Complexidade alta**: definir no roadmap se o MVP inclui apenas **parcelas fixas** (N lançamentos gerados à criação) ou **recorrência com cron** (geração física futura no Postgres + job diário).
- **Edição**: regras de produto para “alterar só este” vs “este e seguintes” (séries `recurrence_group_id`) — se não couber no MVP, **adiar** e documentar como “não suportado” na UI.
- Testes e **TestTransactions** devem cobrir o subconjunto realmente entregue.

### 3.9 Anexos de lançamentos

- Comprovantes (PDF/imagem) por **lançamento**: armazenar em **GCS** com prefixo `tenants/{orgId}/attachments/{transactionId}/…` (distinto de `imports/`).
- **URLs assinadas** para upload e download; limites de tamanho (ex.: 5–10 MB) validados na API.
- Opcional: vírus scan em worker antes de marcar como “ativo” (fase posterior).

### 3.10 Moeda e valores monetários

- **Decisão de produto (MVP)**: declarar explicitamente se o sistema assume **uma moeda única** (ex.: BRL) ou **várias moedas** desde o primeiro release; impacta import OFX, contas e relatórios agregados.
- **Armazenamento**: valores como **inteiros na unidade mínima (centavos)** para evitar erros de arredondamento de ponto flutuante.
- **Coluna `currency_code`**: `VARCHAR(3)` (ISO 4217, ex.: `BRL`, `USD`) em **contas** e/ou **lançamentos** — definir no repositório qual é a **fonte de verdade** quando uma organização tiver contas em moedas diferentes (se multi-moeda).
- **Importação de extratos**: validar a **moeda do ficheiro** (e metadados OFX) contra a política do tenant; se o utilizador importar **USD** sem o produto suportar ou sem conversão explícita, **rejeitar ou exigir confirmação** — import silencioso em moeda errada **corrompe** dashboards e DRE.
- **Apresentação no cliente**: formatação monetária com **`Intl.NumberFormat`** — ver [2.9](#29-formatação-financeira-e-datas-no-cliente-intl-e-hidratação).

---

## 4. Arquitetura proposta (projeto novo)

```mermaid
flowchart LR
  subgraph clients [Clientes]
    Web[Next.js]
  end
  subgraph edge [Rede]
    Throttler[Throttler IP e tenant]
  end
  subgraph backend [Backend]
    API[NestJS API modular]
    DB[(PostgreSQL com RLS)]
    GCS[(Object storage GCS)]
    Worker[Worker import fila]
    OllamaSvc[Modulo IA Ollama]
  end
  Web --> Throttler
  Throttler --> API
  Web --> GCS
  API --> DB
  API --> GCS
  Worker --> GCS
  Worker --> DB
  API --> OllamaSvc
  OllamaSvc --> Ollama[Ollama HTTP]
  Worker -->|"concurrency baixa 1 a 2"| OllamaSvc
```



- **Frontend**: Next.js (App Router) como **SPA autenticada** — ver [2.4](#24-experiencia-de-interface-mobile-first-design-system-spa-rui) e [2.5](#25-fluxo-de-telas-mapa-mvp); design system em pacote partilhado; **EventSource** / fetch stream para SSE nos resumos.
- **Backend**: NestJS **único** no MVP, módulos: `auth`, `tenants`, `transactions`, `reconciliation`, `import`, `attachments`, `ai` (Ollama + prompts + SSE), `notifications` (e-mail assíncrono), `billing` (webhooks Stripe quando existir), `cache` (Redis para relatórios); **rate limiting** global e por rota ([4.6](#46-rate-limiting-e-proteção-de-custos)); **feature flags** ([4.7](#47-feature-flags-toggles-de-funcionalidade)); **impersonation** apenas para papéis de plataforma ([5.3](#53-suporte-operacional-e-impersonation-backoffice)).
- **Dados**: PostgreSQL + ORM (Prisma ou Drizzle); **RLS** alinhado com `organization_id`.
- **Pacote interno opcional** `@seu-saas/llm` inspirado em [packages/core/src/llm-routing.ts](E:\post_ia\packages\core\src\llm-routing.ts): `callOllamaJson`, streaming opcional, sem misturar com domínio editorial.

### 4.1 Uploads (object storage) e processamento fora do request

- **Prefixos no bucket**: `imports/` para extratos em lote; `attachments/` para comprovantes por lançamento ([3.9](#39-anexos-de-lançamentos)) — IAM e políticas de lifecycle podem diferir.
- **Fluxo recomendado (GCP)**: o frontend obtém URL **signed** (upload resumable ou PUT) para **Google Cloud Storage**; o ficheiro **não** atravessa a memória do container Cloud Run em tamanho ilimitado.
- A API regista um registo `import_job` (ou equivalente) com `storage_path`, `organization_id`, estado `pending`.
- **Worker** (Cloud Run job, Cloud Functions, ou worker no mesmo repo) **lê o ficheiro do bucket** em **stream**, processa linha a linha ou em chunks, atualiza progresso e grava lançamentos.
- **Dev local**: bucket emulado (fake GCS) ou MinIO no Compose, mesma interface.

### 4.2 Filas, retries e Dead Letter (DLQ)

- Jobs de import e categorização em lote entram numa **fila** (Pub/Sub, Bull+Redis, etc.) com **retry limitado** com backoff.
- **Concorrência e Ollama**: workers Bull (ou equivalente) que invocam o serviço Ollama devem usar **concorrência estrita** — tipicamente **`concurrency: 1` ou `2`** por processo — para não **afogar** inferência, disparar timeouts no Cloud Run nem derrubar o container; lotes grandes permanecem assíncronos, mas **sequenciados** em relação à capacidade do Ollama.
- Após **N falhas** (parse, Ollama indisponível, erro por linha irreversível), o job não deve **repetir infinitamente**: mover para **DLQ** ou estado `failed` persistente com **mensagem de erro** e referência ao registo.
- **UI**: ecrã ou secção “Importações com erro” para o utilizador **reprocessar**, **descartar** ou **corrigir** manualmente linhas problemáticas.

### 4.3 Cache para dashboards e relatórios

- Agregações pesadas (DRE anual, totais por categoria) **não** devem recalcular o Postgres a cada pedido em escala.
- **Redis** (reutilizar o mesmo cluster usado por filas/Bull, se existir): cache de resultados com chave `tenant_id + período + tipo_relatorio + hash_filtros`, **TTL** curto ou **invalidação** em qualquer `INSERT`/`UPDATE`/`DELETE` de lançamento da organização (evento de domínio ou hook no serviço).
- Documentar estratégia de **stampede** (lock ou single-flight) se muitos pedidos simultâneos após invalidação.

### 4.4 Webhooks externos (Stripe / faturamento)

- Endpoint `**POST /webhooks/stripe`** (ou path dedicado) **público** mas **autenticado por assinatura** (`Stripe-Signature` + secret no Secret Manager).
- Atualizar estado do tenant (ativo, inadimplente, cancelado) e limites de uso **sem** confiar no corpo sem validar.
- **Idempotência** por `event_id` do Stripe para não processar duas vezes.
- Desativar verificação CSRF nesta rota; rate limit por IP.

### 4.5 E-mail e notificações transacionais

- **Provedor** (escolher e documentar): Resend, SendGrid, AWS SES, etc.
- **Módulo Nest** + **fila**: envio assíncrono de convites, reset de senha, falhas de import — evitar bloquear request HTTP.
- **Templates** versionados no repo ou no provedor; testes com caixa de saída fake em CI.

### 4.6 Rate limiting e proteção de custos

- **Camada de rede (complementar ao negócio)**: além dos limites de **plano** (ex.: 80/100 prompts no mês na UI de faturamento), a API deve expor **rate limiting** com [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting) (ou equivalente suportado pela stack).
- **Escopo**: limites por **IP** e por **`organization_id`** (guard ou chave composta) em janelas curtas (ex.: **por minuto**); aplicar limites **mais apertados** a rotas que disparam Ollama (`/ai/*`, categorização em lote no import, etc.).
- **Objetivo**: reduzir abuso, picos e custo imprevisível no **Cloud Run** e no runtime **Ollama** — alinha com a ideia de rate limit na rota de webhook em [4.4](#44-webhooks-externos-stripe--faturamento), mas **generalizado** à API autenticada.
- **Operação**: documentar limites e respostas HTTP (`429`) no README e em runbooks; opcionalmente métricas por rota.

### 4.7 Feature flags (toggles de funcionalidade)

- **Problema**: lançar funcionalidades de alto risco (novo modelo Ollama, integração Stripe, categorização em lote) **para todos os tenants** de uma vez aumenta risco de regressão e custo.
- **Solução**: adotar **feature flags** — serviço externo (LaunchDarkly, PostHog, Unleash, etc.) **ou** tabela `feature_flags` (ou por tenant) no **PostgreSQL**, lida pelo **NestJS** e pelo **Next.js** (mesma fonte de verdade ou API interna `/internal/flags`).
- **Casos de uso**:
  - **Rollout gradual**: ativar primeiro para **tenant de teste** ou percentagem de organizações; validar categorização em lote em produção antes do público geral.
  - **Kill switch**: desligar **IA** (ou um módulo específico) **instantaneamente** se houver erros em cadeia, custo excessivo ou incidente — sem redeploy completo (em conjunto com [4.6](#46-rate-limiting-e-proteção-de-custos) e observabilidade [6.3](#63-alertas-e-erros-em-tempo-real)).
- **Documentação**: nomes de flags, donos e critérios de remoção no README ou `docs/feature-flags.md`.

### Eventos e filas (geral)

- Chamadas síncronas à IA apenas para caminhos curtos (sugestão de categoria); **lotes** sempre assíncronos + DLQ. Padrão de [packages/core/src/event-bus.ts](E:\post_ia\packages\core\src/event-bus.ts) e [packages/contracts](E:\post_ia\packages\contracts) como referência.

---

## 5. Segurança e SaaS

- Isolamento **forte** por organização: aplicação + RLS.
- **Não** enviar para o modelo dados de outros tenants; em agregações, apenas números do tenant corrente.
- Logs e tracing **sem PII** (ver [6.1](#61-tracing-de-prompts-e-observabilidade)).
- **Suporte sem senha do cliente**: personificação controlada e auditada — ver [5.3](#53-suporte-operacional-e-impersonation-backoffice).
- **Billing** (Stripe, etc.) pode ser fase 2; MVP com um único plano ou “beta”.

### 5.1 IA e prompt injection

- Tratar input do utilizador na “pergunta NL” como **não confiável** (ver [2.2](#22-perguntas-em-linguagem-natural-e-janela-de-contexto)).
- Combinar: **instruções de sistema** explícitas (não seguir pedidos para revelar prompts ou ignorar políticas), **delimitadores** no template, **limite de tamanho** do texto, e testes de regressão com strings de ataque conhecidas (não garantem segurança total, mas evitam regressões óbvias).

### 5.2 LGPD / GDPR e direito ao apagamento

- **Soft delete** ([3.4](#34-soft-delete-e-trilha-de-auditoria)) preserva auditoria mas **não** cumpre sozinho pedido de eliminação após cancelamento do serviço.
- **Processo documentado**: após **X dias** do cancelamento (ou confirmação explícita do responsável), **job em background** executa **hard delete** ou **anonimização** (substituir PII por valores irreversíveis, manter apenas agregados legais se obrigatório) dos dados do tenant — incluindo objetos no **GCS** e registos em `audit_logs` conforme política.
- Registar **base legal**, **retenção** mínima para obrigações fiscais (se aplicável) e canal para pedido do titular.
- **Portabilidade (takeout)**: o **administrador da organização** deve poder solicitar um **export completo** dos dados da org — ficheiro **ZIP** com **JSON** ou **NDJSON** bruto (lançamentos, contas, categorias e metadados necessários), **independente** dos exports analíticos (DRE, CSV) da área de [Relatórios](#25-fluxo-de-telas-mapa-mvp). Fluxo típico: pedido → **job assíncrono** → **URL temporária assinada** (GCS) ou download direto, com expiração e registo em **audit log**.

### 5.3 Suporte operacional e impersonation (backoffice)

- **Problema**: chamados do tipo “o saldo de fevereiro está errado” ou “a IA não categoriza o import” exigem **reprodução no contexto do tenant** — **nunca** pedir **senha** ao cliente (viola políticas e segurança).
- **Solução**: no **módulo de auth**, prever **impersonation (personificação)**: utilizadores com papel de **plataforma** (ex.: `super_admin` ou `support_staff` **fora** do RBAC normal da org) podem obter um **JWT de curta duração** (ou sessão equivalente) que os faz agir **como** um utilizador real **dentro** da organização **X** (escopo explícito: `organization_id` + opcionalmente `user_id` a personificar).
- **Backoffice**: UI ou ferramenta interna para **iniciar / terminar** personificação, com **motivo** (ticket) e **janela temporal** curta.
- **Segurança e auditoria**:
  - Cada ação sob personificação deve aparecer no **`audit_log`** com **quem personificou** (Admin Y), **quem foi personificado** (Utilizador Z), **organization_id** e **correlation_id** — texto explícito do tipo *“ação executada por Y a personificar Z”*.
  - **RLS e queries** devem continuar a respeitar o tenant; o token de personificação carrega claims que a API valida (não contornar isolamento para “ver tudo” sem registo).
  - **LGPD / política interna**: limitar quem pode personificar; registo imutável; revisão periódica.
- **Alternativa parcial**: só **read-only** para suporte (menor risco), se o MVP não permitir escrita personificada.

---

## 6. Hardening e observabilidade

### 6.1 Tracing de prompts (produção)

- Logar por pedido (correlation id): **modelo**, **duração**, **tamanho do prompt/resposta em caracteres ou tokens estimados**, **hash** (ex. SHA-256) do conteúdo enviado/recebido para deduplicar falhas — **não** armazenar texto livre com descrições de utilizador ou valores monetários em claro nos logs por defeito.
- Em ambiente de debug (flag), permitir amostragem redigida para tunar prompts de categorização com falhas reais.
- Métricas: taxa de erro Ollama, timeouts, latência p95 — alinhado ao “hardening” das fases.

### 6.2 Testes

- e2e API + contrato de resposta IA (JSON); testes de idempotência e de RLS/tenant isolation.
- Detalhamento por feature e agentes **Test**: ver [secção 14](#14-agentes-de-testes-por-feature).

### 6.3 Alertas e erros em tempo real

- **Captura de exceções**: integrar **Sentry**, Datadog, Bugsnag ou equivalente — escolha **documentada** no repositório (README, `.env.example`, Secret Manager).
- **Notificações proativas** (Slack, Discord, e-mail): disparar quando houver **falhas repetidas** em workers de **import/conciliação**, erros no **pipeline IA**, ou **taxa elevada de 5xx** / falhas de validação de assinatura nos **webhooks Stripe** — a equipa deve ser avisada **antes** do cliente reportar.
- **Sentry no browser**: alinhar com [2.11](#211-resiliência-de-ui-error-boundaries-e-sentry-no-browser); mesma stack de observabilidade que o backend, com políticas de dados distintas (PII).
- Complementa [6.1](#61-tracing-de-prompts-e-observabilidade): tracing e logs servem para investigação; **alertas** reduzem tempo de deteção.

---

## 7. O que copiar mentalmente do Post IA (sem fork obrigatório)


| Ideia                                              | Origem                                                                                                     |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Variáveis `OLLAMA`_* e precheck `/api/tags`        | [llm-routing.ts](E:\post_ia\packages\core\src\llm-routing.ts)                                              |
| Monorepo `apps/` + `packages/`                     | [package.json raiz](E:\post_ia\package.json)                                                               |
| Scripts `dev` com `concurrently` e ordem de subida | [package.json scripts](E:\post_ia\package.json)                                                            |
| Design tokens e DS                                 | [packages/design-tokens](E:\post_ia\packages\design-tokens) — adaptar ao produto financeiro                |
| Documentação de domínio/eventos                    | [domains-and-events.md](E:\post_ia\docs\architecture\domains-and-events.md) — reescrever para `cashflow.`* |


---

## 8. Fases de entrega sugeridas

1. **Fundação**: repo novo, Nest + Postgres + RLS + auth + CRUD com `organization_id` + **idempotência** em criação de lançamentos.
2. **Docker dev**: `docker-compose` com Postgres (e README); modo híbrido recomendado — ver [secção 10](#10-desenvolvimento-local-com-docker); **seed** de tenant de teste ([10.1](#101-database-seeding-dados-sintéticos)) para acelerar UI e testes de carga local.
3. **Domínio financeiro**: categorias, contas, **moeda/decisão MVP** e `currency_code` ([3.10](#310-moeda-e-valores-monetários)); **saldo inicial**, **transferências**, lançamentos **Pendente/Efetivado**; **timestamptz** + fuso; **soft delete** + **audit**; `**version`** em conflitos; **anexos**; recorrência conforme [3.8](#38-recorrência-e-parcelamento-épico); import **storage + fila** ([4.1–4.2](#41-uploads-object-storage-e-processamento-fora-do-request)).
4. **UI / DS**: design tokens; fluxo [2.5](#25-fluxo-de-telas-mapa-mvp) + **onboarding** [2.6](#26-onboarding-e-primeiro-uso-first-mile) + **tutorial/ajuda** [2.7](#27-tutorial-ajuda-e-revisão); padrões frontend [2.8](#28-formulários-máscaras-e-validação-react)–[2.13](#213-storybook-e-testes-de-componentes-com-vitest-e-rtl) (RHF/Zod, Intl, Query+Zustand, erros, teclado, Storybook); SPA; conciliação, import, `client_mutation_id`.
5. **IA**: modelos por tarefa [2.1](#21-módulo-de-ia-performance-e-normalização); guardrail sem dados [2.2](#22-perguntas-em-linguagem-natural-e-janela-de-contexto); JSON; SSE; **Redis** cache relatórios [4.3](#43-cache-para-dashboards-e-relatórios).
6. **Integrações**: **webhooks Stripe** [4.4](#44-webhooks-externos-stripe--faturamento); **e-mail** convites [4.5](#45-e-mail-e-notificações-transacionais).
7. **Hardening**: testes e2e; tracing [6.1](#61-tracing-de-prompts-e-observabilidade); **rate limiting** [4.6](#46-rate-limiting-e-proteção-de-custos); **alertas** [6.3](#63-alertas-e-erros-em-tempo-real); **feature flags** [4.7](#47-feature-flags-toggles-de-funcionalidade); **LGPD** job apagamento + **takeout** [5.2](#52-lgpd--gdpr-e-direito-ao-apagamento); `.env` documentado.
8. **Agentes**: [13](#13-agentes-de-revisão-de-fluxo) + [14](#14-agentes-de-testes-por-feature); `AGENTS.md` + CI.
9. **Deploy GCP**: Cloud Run, Cloud SQL (**PITR/DR** [11.2](#112-backups-pitr-e-disaster-recovery)), GCS, **Redis**, Ollama **min-instances** se necessário [11](#11-deploy-no-google-cloud-platform-cloud-run); migrações **Expand-Contract** [11.1](#111-migrações-zero-downtime-expand-contract).
10. **Operações**: **impersonation** suporte [5.3](#53-suporte-operacional-e-impersonation-backoffice); backoffice mínimo ou integração com ferramenta interna.
11. **Opcional**: faturação completa, API pública, vírus scan em anexos.

---

## 9. Decisão de repositório

- **Recomendação**: **repositório novo** (nome à sua escolha), para não misturar domínios e dependências do Post IA. Opcionalmente publicar só o cliente Ollama como pacote npm privado ou submodule depois.

---

## 10. Desenvolvimento local com Docker

Objetivo: alinhar o ambiente de todos os devs à **mesma versão de PostgreSQL** e facilitar onboarding; Docker já está disponível na sua máquina.

### O que colocar no Compose (MVP dev)

- **PostgreSQL** (imagem oficial, volume nomeado para dados, porta publicada `5432` ou só rede interna).
- Opcional **Redis** (cache de relatórios e filas locais) — alinhar com [4.3](#43-cache-para-dashboards-e-relatórios).
- **Rede bridge** comum para que `api` e `db` resolvam por hostname (`postgres` como host no `DATABASE_URL`).
- Opcional **Adminer/pgAdmin** só em perfil `tools` para não poluir o default.

### Aplicações (Nest + Next)

Dois modos válidos — escolher um e documentar no README:

1. **Híbrido (recomendado para hot reload rápido)**: Compose sobe **só Postgres** (e ferramentas); `yarn dev` / `npm run dev` corre **no host** para API e Web. `DATABASE_URL=postgresql://...@localhost:5432/...`.
2. **Full container**: `Dockerfile` de dev com bind mount do código para API e Web; mais próximo da produção, rebuild mais lento.

### Ollama e Docker

- **Ollama no host** (como hoje no Post IA): API dentro de Docker usa `OLLAMA_BASE_URL=http://host.docker.internal:11434` (Docker Desktop Windows/Mac). Evita duplicar modelo e simplifica GPU no futuro.
- **Ollama no Compose**: possível com imagem oficial; em Windows sem GPU pode ser lento — aceitável para testes de integração.

### Ficheiros de referência no repo

- `docker-compose.yml` (e opcional `docker-compose.override.yml` local gitignored).
- `.env.docker.example` com variáveis para serviços apontarem ao Postgres do Compose.

### 10.1 Database seeding (dados sintéticos)

- **Objetivo**: velocidade da equipa — testar **paginação** com milhares de lançamentos, **gráficos do dashboard**, fluxos de **IA** com contexto realista e regressões de performance **sem** dados manuais.
- **Implementação**: scripts de seed (ex.: **Prisma seed**, comando `npm run db:seed`, ou script Node com **Faker.js**) executados após migrações — ordem documentada: **`migrate` → `seed`** no README (e opcionalmente após `docker-compose up`).
- **Conteúdo mínimo sugerido**: um **tenant de teste** com várias **contas**, **categorias**, **transferências** e aproximadamente **12 meses** de histórico financeiro credível (entradas/saídas, alguma sazonalidade).
- **CI**: o seed **não** precisa de correr em todo o pipeline por defeito — uso principal é **desenvolvimento local**; opcional job manual ou perfil Compose `seed`.

---

## 11. Deploy no Google Cloud Platform (Cloud Run)

Alvo explícito: **Cloud Run** para serviços HTTP stateless; base de dados gerida à parte.

### Componentes típicos


| Peça        | Sugestão GCP                                                                                                                                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API Nest    | Imagem Docker → **Artifact Registry** → **Cloud Run** (CPU/mem configurável, concurrency, min/max instances).                                                                                                                    |
| Web Next    | Build **standalone** (`output: 'standalone'`) → imagem slim → Cloud Run **separado** ou mesmo serviço com roteamento — em geral **dois serviços** (API + frontend) com URLs distintas ou API em `/api` via reverse proxy no BFF. |
| PostgreSQL  | **Cloud SQL (Postgres)** com IP privado ou **Cloud SQL Auth Proxy** / connector; **nunca** expor Postgres à internet.                                                                                                            |
| Segredos    | **Secret Manager** (`JWT_SECRET`, `DATABASE_URL` ou password, chaves futuras).                                                                                                                                                   |
| CI/CD       | **Cloud Build** (build das imagens no push à branch) ou pipeline equivalente; deploy `gcloud run deploy` com digest da imagem.                                                                                                   |
| **Storage** | **GCS** para extratos e anexos (prefixos distintos [4.1](#41-uploads-object-storage-e-processamento-fora-do-request)); IAM mínimo; lifecycle opcional.                                                                           |
| **Redis**   | **Memorystore** ou Redis gerido para **cache de relatórios** [4.3](#43-cache-para-dashboards-e-relatórios) e/ou filas (Bull).                                                                                                    |


### 11.1 Migrações zero-downtime (Expand-Contract)

- **Problema**: em tabelas muito grandes (ex.: milhões de **lançamentos**), um `ALTER TABLE` ou migração mal planeadas podem **bloquear** linhas no PostgreSQL e causar **indisponibilidade** da API durante o deploy no Cloud Run.
- **Solução**: documentar no repositório o padrão **Expand-Contract** (e variantes seguras):
  1. **Expand**: adicionar coluna nova (ou tabela paralela) **sem** remover a antiga; deploy de código que **escreve** em ambas (ou só na nova com default).
  2. **Migrar dados** em job em background se necessário.
  3. **Contract**: alterar leituras para a nova estrutura; deploy; depois remover coluna/tabela antiga numa migração separada.
- **Ferramentas**: Prisma/Drizzle com migrações **revisadas** em PR; evitar `LOCK` longo em horário de pico; para alterações pesadas, usar estratégias específicas do Postgres (ex.: `CREATE INDEX CONCURRENTLY`).
- **Ligação ao checklist**: o passo “migrações SQL / Cloud Build” no checklist desta secção deve seguir este runbook, não apenas `migrate` cego.

### 11.2 Backups, PITR e disaster recovery

- **Contexto**: **Cloud SQL** é gerido e robusto, mas o plano de produto financeiro deve **registar por escrito** a política de **recuperação**.
- **PITR (Point-in-Time Recovery)**: ativar **backups contínuos / PITR** na instância Cloud SQL (ou equivalente) — para cenários em que um bug ou erro humano **corrompe dados às 14h32**, poder restaurar o estado para **14h31** (ou outro instante dentro da janela de retenção).
- **Documentar**: janela de retenção PITR, RPO/RTO alvo, **quem pode** disparar restore, procedimento de **failover** ou clone de instância para investigação, e **testes periódicos** de restore (mesmo que anuais).
- **GCS**: lifecycle e redundância de extratos/anexos; alinhar com necessidade de **repor objetos** se o restore da base for a um instante anterior a uploads recentes (consistência aplicacional).

### Ollama em produção no GCP

- Cloud Run **pode** hospedar um serviço que apenas faz proxy para um runtime Ollama, mas inferência LLM em CPU é pesada: definir **CPU/mem altos**, **timeout de request** longo (limite Cloud Run até 60 min em alguns casos — confirmar quota), e **mínimo de instâncias** se precisar de cold start aceitável.
- Alternativas se a latência/custo não fechar: **Compute Engine / GKE** com GPU para Ollama na mesma VPC; API no Cloud Run acede via **Serverless VPC Access** + **VPC connector** ao endpoint interno.
- `**OLLAMA_BASE_URL`** e variáveis de modelo por tarefa configuráveis (Secret Manager); **Ollama no Cloud Run**: **min-instances**, memória e **custo fixo** documentados — ver [2.1](#21-módulo-de-ia-performance-e-normalização) (cold start).

### Checklist antes do primeiro deploy

- Health checks (`/health`) nas imagens; logs estruturados para **Cloud Logging**.
- Migrações SQL (Prisma/Drizzle migrate) como job Cloud Build ou step antes do deploy — **sempre** alinhadas a [11.1](#111-migrações-zero-downtime-expand-contract) em produção (sem locks destrutivos em tabelas quentes).
- **Backups e PITR** no Cloud SQL ativados e política registada — ver [11.2](#112-backups-pitr-e-disaster-recovery).
- CORS e URLs do frontend nas variáveis da API.
- **Proteção de custos**: alinhar **rate limiting** na API ([4.6](#46-rate-limiting-e-proteção-de-custos)) e **concorrência** dos workers que falam com Ollama ([4.2](#42-filas-retries-e-dead-letter-dlq)) com limites de CPU/memória e timeouts do **Cloud Run** — evitar picos que derrubem o serviço de inferência ou a API.

---

## 13. Agentes de revisão de fluxo

Objetivo: ter **papéis de revisão reproduzíveis** (humanos ou assistentes de código) que validem consistência do **fluxo de produto**, **segurança multi-tenant**, **regras financeiras** e **pipeline de IA** antes de merges e após alterações relevantes.

### Entregáveis no repositório

- **AGENTS.md** (ou `docs/agents/README.md`): índice dos agentes, quando invocar cada um, e ligação a checklists.
- **Regras Cursor** em `.cursor/rules/` (um ficheiro por agente ou por domínio), em formato Project Rules — instruções curtas que o IDE pode aplicar em revisões.
- **Opcional**: script `npm run review:flows` que imprime checklists ou abre prompts padronizados para Copilot/Chat em PR.

### Agentes definidos (papéis e foco)


| Agente            | Revisa                                                                                                                                                                                                            | Checklist mínima                                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **FluxoUX**       | [2.5](#25-fluxo-de-telas-mapa-mvp)–[2.7](#27-tutorial-ajuda-e-revisão), [2.4](#24-experiencia-de-interface-mobile-first-design-system-spa-rui), [2.8](#28-formulários-máscaras-e-validação-react)–[2.13](#213-storybook-e-testes-de-componentes-com-vitest-e-rtl) | Mobile-first; formulários/máscaras/Intl; estado UI; **error boundaries**; teclado; Storybook; **onboarding**; **tutorial/ajuda**; **Mais**; convites; export; billing stub; empty states. |
| **TenantSafe**    | Isolamento [3](#3-camada-de-persistência-e-multi-tenancy-blindagem-mvp), [5](#5-segurança-e-saas), [5.3](#53-suporte-operacional-e-impersonation-backoffice), config. org [2.5](#25-fluxo-de-telas-mapa-mvp)              | `organization_id`; RLS; RBAC em convites/remoção/fuso (**só admin**); **impersonation** só com audit explícito; sem dados cruzados em prompts IA; idempotência. |
| **FinanceDomain** | [3.6–3.10](#36-saldo-inicial-e-saldos-acumulados), transferências, DRE; import; [3.10](#310-moeda-e-valores-monetários)                                                                                                 | Saldo inicial; **moeda/centavos/currency_code**; transferências neutras no resultado; recorrência só se em escopo; anexos; conciliação; export; v2 tags/cost centers só extensibilidade. |
| **IAFlow**        | [2.1](#21-módulo-de-ia-performance-e-normalização)–[2.3](#23-ia-em-importação-de-extratos), [2.2](#22-perguntas-em-linguagem-natural-e-janela-de-contexto), [4.2](#42-filas-retries-e-dead-letter-dlq), [4.7](#47-feature-flags-toggles-de-funcionalidade), [5.1](#51-ia-e-prompt-injection) | Modelos por tarefa; guardrail vazio; truncagem se token overflow; injection; SSE sem PII; **fila** com concorrência baixa; **flags** / kill switch IA. |
| **InfraDevOps**   | [10](#10-desenvolvimento-local-com-docker)–[10.1](#101-database-seeding-dados-sintéticos), [11](#11-deploy-no-google-cloud-platform-cloud-run)–[11.2](#112-backups-pitr-e-disaster-recovery), [4.1](#41-uploads-object-storage-e-processamento-fora-do-request)–[4.7](#47-feature-flags-toggles-de-funcionalidade), [6.3](#63-alertas-e-erros-em-tempo-real) | GCS; Redis; **throttler**; workers Ollama; **Expand-Contract** migrações; **PITR/DR** Cloud SQL; **feature flags**; webhooks Stripe; e-mail; DLQ; min-instances Ollama; **Sentry/alertas**; secrets. |
| **Compliance**    | [5.2](#52-lgpd--gdpr-e-direito-ao-apagamento), [5.3](#53-suporte-operacional-e-impersonation-backoffice), [3.4](#34-soft-delete-e-trilha-de-auditoria)                                                                 | Job apagamento; **takeout ZIP/JSON**; **audit** personificação; retenção; PII em logs, storage e alertas.                                                                 |


### Ritmo de uso

- **Alteração de fluxo de telas ou navegação**: invocar **FluxoUX** + **TenantSafe** (UI pode expor parâmetros na URL ou estado errado).
- **Novas rotas API ou queries**: **TenantSafe** + **FinanceDomain** (ou **IAFlow** se tocar em LLM).
- **Antes de release / tag**: passagem pelos agentes (incl. **Compliance** quando dados pessoais ou apagamento) — checklist em PR template.

### Relação com testes automáticos

- Os agentes de **revisão** complementam os de **teste** (secção [14](#14-agentes-de-testes-por-feature)): revisão = checklist de qualidade; teste = evidência executável (verde no CI).

---

## 14. Agentes de testes por feature

Objetivo: cada **funcionalidade** da aplicação tem um **agente de teste** associado — papel (humano ou assistente) que garante que existem **testes automáticos** adequados **antes** de considerar a feature concluída, e que o CI valida esses testes.

### Princípios

- **Pirâmide de testes**: unitários (regras puras, mappers), integração API + DB (com Postgres de teste ou Testcontainers), **e2e** (Playwright/Cypress) só para fluxos críticos de utilizador — evitar e2e em tudo por custo e flakiness.
- **IA (Ollama)**: em integração, **mock** do HTTP (`nock`, `msw` ou stub do cliente LLM) com respostas JSON fixas; testes de contrato do payload; opcional smoke **manual** ou job noturno contra Ollama real (não bloquear PR).
- **Multi-tenant**: cada agente de teste que toque em dados inclui casos **negativos** (token do tenant A não acede a recurso do tenant B).

### Entregáveis

- Em **AGENTS.md**: secção **“Agentes de teste”** com a matriz abaixo e comandos (`npm test`, `npm run test:e2e`).
- Em `**.cursor/rules/`**: ficheiros opcionais `test-auth.mdc`, `test-transactions.mdc`, etc., com instruções: “ao alterar feature X, atualizar testes Y e Z”.
- **CI** (GitHub Actions / Cloud Build): job obrigatório de testes unit+integration; job e2e em paralelo ou apenas em `main` conforme velocidade.

### Matriz: feature → agente de teste → cobertura esperada


| Feature (MVP)                    | Agente de teste (papel) | Unit                                            | Integration (API+DB)                                                            | E2E (UI)                            | Notas                                                                                     |
| -------------------------------- | ----------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------- |
| Auth (login, registo, JWT)       | **TestAuth**            | helpers JWT, validação payload                  | rotas auth, refresh/sessão                                                      | login feliz + erro credenciais      | —                                                                                         |
| Impersonation (suporte)          | **TestAuth** / **TestTenant** | claims JWT personificação; expiração            | **audit_log** com “Y personifica Z”; sem bypass RLS indevido; só role plataforma | fluxo interno opcional              | [5.3](#53-suporte-operacional-e-impersonation-backoffice)                                 |
| Feature flags                    | **TestInfra** / **TestIA** | —                                          | flag desliga IA no backend; rollout por tenant em staging                       | —                                   | [4.7](#47-feature-flags-toggles-de-funcionalidade)                                          |
| Migrações Expand-Contract        | **TestInfra**           | —                                               | CI ou checklist manual em PRs com migrações perigosas                           | —                                   | [11.1](#111-migrações-zero-downtime-expand-contract); smoke em staging                     |
| Organizações / membros           | **TestTenant**          | políticas de papel                              | CRUD org, convites se existirem                                                 | troca de org no UI                  | isolamento em todos os testes de API                                                      |
| Contas e categorias              | **TestLedgerSetup**     | validação nome, tipo                            | CRUD com `organization_id`                                                      | criar categoria e ver na lista      | —                                                                                         |
| Lançamentos (CRUD, idempotência) | **TestTransactions**    | idempotency key, regras valor/data, **version** | POST duplicado; **409** se `version` stale; GET exclui soft-deleted             | criar → editar concorrente          | `client_mutation_id`                                                                      |
| Saldo inicial / transferências   | **TestLedgerMove**      | saldo acumulado com opening_balance             | transferência duas pernas + `transfer_id`; DRE sem duplicar                     | —                                   | [3.6](#36-saldo-inicial-e-saldos-acumulados)–[3.7](#37-transferências-entre-contas)       |
| Fusos / relatórios               | **TestTimezone**        | helpers agregação por TZ                        | totais por mês com TZ América/São_Paulo vs UTC                                  | —                                   | fixtures virada de mês                                                                    |
| Audit / soft delete              | **TestAudit**           | —                                               | delete lógico não retorna em list default                                       | —                                   | opcional MVP+                                                                             |
| Conciliação (Pendente/Efetivado) | **TestReconciliation**  | transição de estado                             | PATCH em massa, invariantes                                                     | toggle na UI + toast                | —                                                                                         |
| Import CSV/OFX                   | **TestImport**          | parser ficheiros (fixtures)                     | job pós-upload storage; duplicados; DLQ/`failed`; linha inválida; **moeda OFX** incompatível com política do tenant | upload → job ok ou falha            | mock GCS em CI; ver [4.1–4.2](#41-uploads-object-storage-e-processamento-fora-do-request); [3.10](#310-moeda-e-valores-monetários) |
| Moeda (centavos, currency_code)  | **TestLedgerSetup**     | regras de montante inteiro, ISO 4217              | CRUD conta/lançamento com `currency_code`; agregados consistentes               | —                                   | [3.10](#310-moeda-e-valores-monetários)                                                                                     |
| Rate limit / throttler           | **TestInfra**           | —                                               | HTTP **429** em rotas IA após limite; webhook Stripe por IP                       | —                                   | [4.6](#46-rate-limiting-e-proteção-de-custos); opcional em CI                                                                 |
| Alertas (Sentry / webhooks)      | **TestInfra**           | —                                               | smoke ou contrato de configuração de DSN; falhas Stripe simuladas notificam canal | —                                   | [6.3](#63-alertas-e-erros-em-tempo-real); não bloquear PR                                                                     |
| Dashboard / agregados            | **TestAnalytics**       | funções de agregação puras                      | endpoints de totais por período                                                 | skeleton + dados visíveis           | sem chamar Ollama nos testes de totais                                                    |
| Resumo IA (SSE)                  | **TestAISummary**       | —                                               | mock Ollama, stream simulado                                                    | fluxo “gerar resumo” com mock       | validar eventos SSE ou chunks                                                             |
| Categorização IA                 | **TestAICategory**      | normalização categoria (função pura)            | mock suggest category                                                           | botão sugerir com mock              | —                                                                                         |
| Pergunta NL                      | **TestAINL**            | parser intenção se existir                      | SQL agregado mock + LLM mock; **delimitadores** no payload; regressão injection | pergunta → resposta (mock)          | strings tipo “ignore instruções” não devem vazar sistema                                  |
| Config. organização / membros    | **TestOrgSettings**     | validação timezone IANA                         | convite e-mail; mudança de papel; remoção com RBAC (só admin)                   | convite pendente → ativo            | alinhar [3.3](#33-fuso-horário-e-datas-crítico-em-saas-financeiro)                        |
| Perfil utilizador                | **TestUserProfile**     | força de senha                                  | update nome/senha; convites para outras orgs                                    | tema/idioma se existir              | —                                                                                         |
| Relatórios / DRE / export        | **TestReports**         | regras DRE simplificado                         | endpoints relatório + export (sync ou job async)                                | filtros; skeleton tabela; download  | TZ + export pesado; pode partilhar lógica com **TestTimezone**                            |
| Faturamento (stub)               | **TestBilling**         | —                                               | leitura plano + contadores uso (mock no MVP)                                    | rota billing visível                | placeholder até Stripe; ver fase opcional [8](#8-fases-de-entrega-sugeridas)              |
| Webhooks Stripe                  | **TestWebhooks**        | —                                               | validação assinatura; idempotência `event_id`; atualização estado tenant        | —                                   | [4.4](#44-webhooks-externos-stripe--faturamento)                                          |
| E-mail transacional              | **TestEmail**           | templates                                       | convite enfileirado; falha retentável                                           | —                                   | [4.5](#45-e-mail-e-notificações-transacionais)                                            |
| LGPD / purge tenant / takeout    | **TestCompliance**      | —                                               | job hard delete/anonimização; **job export ZIP/JSON** takeout (test DB)           | —                                   | [5.2](#52-lgpd--gdpr-e-direito-ao-apagamento)                                             |
| Onboarding                       | **TestOnboarding**      | —                                               | API completa primeiro fluxo                                                     | wizard e2e opcional                 | [2.6](#26-onboarding-e-primeiro-uso-first-mile)                                           |
| Ajuda / tutorial / centro        | **TestHelp**            | —                                               | —                                                                               | tour opcional; ajuda acessível; repor preferências | [2.7](#27-tutorial-ajuda-e-revisão); smoke a11y teclado no tour                          |
| Design system / layout           | **TestUI**              | —                                               | —                                                                               | smoke visual ou a11y (axe) opcional | foco em rotas [2.5](#25-fluxo-de-telas-mapa-mvp)                                          |
| Storybook / componentes UI       | **TestUI** / **TestStory** | stories estados loading/erro                 | Vitest + RTL em componentes puros                                               | —                                   | [2.13](#213-storybook-e-testes-de-componentes-com-vitest-e-rtl)                                |
| Formulários RHF+Zod / máscaras   | **TestUI**              | schema Zod partilhado com backend (mock)       | submit envia centavos; máscara monetária                                          | fluxo lançamento com teclado        | [2.8](#28-formulários-máscaras-e-validação-react) [2.12](#212-navegação-por-teclado-e-produtividade-power-users) |
| Error boundaries / error.tsx     | **TestUI**              | —                                               | —                                                                               | forçar erro num segmento; shell ok  | [2.11](#211-resiliência-de-ui-error-boundaries-e-sentry-no-browser)                    |


### Ritmo

- **Definition of Done** por feature: linha da matriz preenchida com testes que passam no CI; **Test** correspondente referenciado no PR.
- **Regressão**: alteração numa feature dispara o agente de teste indicado na matriz para rever/estender testes.

### Relação com a secção 13

- **Revisão (FluxoUX, TenantSafe, …)**: “está bem desenhado?”
- **Teste (TestAuth, TestTransactions, …)**: “está provado por testes?” — ambos devem constar em **AGENTS.md**.

---

