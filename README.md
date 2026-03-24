# SaaS Fluxo de Caixa (Ollama)

Monorepo **NestJS** (API) + **Next.js** (App Router) + pacote **`@saas-financeiro/llm`** (cliente Ollama com `callOllamaJson`, precheck e timeouts). Multi-tenant por **`organization_id`** em todas as queries; cabeçalho **`X-Organization-Id`** em rotas protegidas; JWT em **`Authorization`**.

## Pré-requisitos

- Node 20+
- Docker (Postgres no Compose) ou PostgreSQL acessível
- [Ollama](https://ollama.com/) no host para desenvolvimento (recomendado), ou URL remota em `OLLAMA_BASE_URL`

## Arranque rápido

O Prisma carrega **`apps/api/prisma/.env`** (versionado) com `DATABASE_URL` por defeito para o Postgres do Docker em **`localhost:55432`**, para `npm run db:migrate` funcionar sem definir variáveis à mão. Para a API Nest, copie credenciais e segredos para **`apps/api/.env`**:

```bash
docker compose up -d postgres
copy apps\api\.env.example apps\api\.env
npm run db:migrate
npm run db:seed
npm run dev
```

*(Em bash: `cp apps/api/.env.example apps/api/.env`.)*

- API: `http://localhost:3101` (ex.: `GET /health`, `POST /auth/login`; porta por defeito para evitar conflito com a 3001)
- Web: `http://localhost:3002` (porta 3002 por defeito para evitar conflito com outros serviços na 3000)
- Utilizador de seed: `demo@example.com` / `password12345`

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | API + Web em paralelo |
| `npm run build` | Build de `llm`, `api`, `web` |
| `npm run db:migrate` | `prisma migrate dev` na API (usa `apps/api/prisma/.env`) |
| `npm run db:seed` | Dados sintéticos (~12 meses) |
| `npm run db:generate` | `prisma generate` |

## Migrações (zero-downtime)

Seguir o padrão **Expand–Contract**: adicionar colunas/tabelas novas sem remover as antigas; migrar dados em job; só depois contrair. Evitar `LOCK` longo em tabelas quentes; usar `CREATE INDEX CONCURRENTLY` quando aplicável. Ver comentários em `apps/api/prisma/migrations/`.

## RLS (PostgreSQL)

A aplicação filtra sempre por `organization_id`. Opcionalmente aplicar `apps/api/prisma/rls.sql` para políticas RLS (requer `set_config('app.current_organization_id', ...)` coerente com o pool de ligações; documentar antes de ativar em produção).

## Ollama em desenvolvimento

- **Host Windows/Mac + API em Docker**: `OLLAMA_BASE_URL=http://host.docker.internal:11434`
- **Tudo no host**: `OLLAMA_BASE_URL=http://localhost:11434`
- Variáveis: `OLLAMA_MODEL_STRUCTURE`, `OLLAMA_REQUEST_TIMEOUT_MS`, `OLLAMA_PRECHECK_TIMEOUT_MS`, `OLLAMA_NUM_PREDICT`
- **Kill switch**: `AI_KILL_SWITCH=1` desativa funcionalidades de IA na API (complementar a feature flag `ai` na tabela `FeatureFlag`)

## Endpoints IA (resumo)

- `GET /ai/health` (público): precheck Ollama
- `POST /ai/suggest-category` (tenant): sugestão de categoria com JSON validado
- `POST /ai/ask` (tenant): agregados SQL primeiro; só depois texto com Ollama; sem dados → resposta imediata sem LLM
- `POST /ai/ask-stream` (tenant): SSE (`summary` + `done` / `error`)
- `GET /ai/flags` (tenant): feature flags efectivas (global + override por organização)

## Outros endpoints úteis

- `GET/POST/PATCH` contas, categorias, lançamentos, transferências — com **audit log** nas mutações
- `POST /auth/impersonate` (JWT de suporte com `User.platformSupport=true`)
- `PATCH /organizations/current/settings`, membros, convites, takeout/purge (stubs LGPD)
- `POST /attachments/register`, `GET /attachments/by-transaction/:id` (URLs GCS exemplo)
- `POST /imports/jobs` + `GET /imports/jobs` (fila/worker stub)
- `GET /reports/dre`, `GET /reports/export.csv` (cache Redis opcional via `REDIS_URL`)
- `GET /billing/plan`, `POST /webhooks/stripe` (stub)
- `GET/PATCH /users/me`, `PATCH /users/me/password`

## Estrutura

- `apps/api` — NestJS, Prisma, `@nestjs/throttler`
- `apps/web` — Next.js, TanStack Query, React Hook Form + Zod (login)
- `packages/llm` — Cliente Ollama partilhado
- `packages/design-tokens` — Tokens CSS

## Documentação de agentes

Ver `AGENTS.md` para revisão e matriz de testes alinhada ao produto.
