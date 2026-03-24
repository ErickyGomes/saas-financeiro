# Agentes de revisão e testes

Este repositório segue o plano **SaaS Fluxo de Caixa com Ollama**: multi-tenant, valores em centavos, agregados antes do LLM, throttling em rotas caras, feature flags e RLS opcional.

## Revisão (checklists manuais ou em PR)

| Agente | Foco |
| --- | --- |
| **FluxoUX** | Mobile-first, formulários (RHF+Zod), `Intl`, error boundaries (`error.tsx`), onboarding futuro |
| **TenantSafe** | `organization_id` em todas as queries; cabeçalho `X-Organization-Id`; sem dados cruzados em prompts |
| **FinanceDomain** | Centavos; transferências com `transfer_id`; resumo exclui transferências do “resultado” por categoria |
| **IAFlow** | Guardrail sem dados; `AI_KILL_SWITCH` e flag `ai`; `callOllamaJson` com delimitadores |
| **InfraDevOps** | `docker-compose`, migrações, Ollama URLs, `SENTRY_DSN` opcional na API |
| **Compliance** | Soft delete; `AuditLog` em mutações; stubs takeout/purge (`docs/compliance-retention.md`) |

Regras Cursor: `.cursor/rules/*.mdc`. Lembrete de fluxo: `npm run review:flows`.

## Testes (Definition of Done)

| Agente de teste | Cobertura esperada |
| --- | --- |
| **TestAuth** | Login/registo; JWT |
| **TestTenant** | Sem `X-Organization-Id` → 400; token de outro tenant → 403 |
| **TestTransactions** | Idempotência `client_mutation_id`; conflito de `version` |
| **TestAISummary** | Mock HTTP Ollama em integração |
| **TestAnalytics** | Endpoint `/transactions/summary` com período |

Comandos: `npm test` (quando configurado por pacote), `npm run build` para verificação de tipos.

## Variáveis críticas

- `DATABASE_URL`, `JWT_SECRET`, `OLLAMA_BASE_URL`, `AI_KILL_SWITCH`
