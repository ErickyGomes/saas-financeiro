# Observabilidade e tracing (IA)

- **Sentry**: definir `SENTRY_DSN` na API (`@sentry/node` em `main.ts`). Opcional: `SENTRY_ENVIRONMENT`, `SENTRY_TRACES_SAMPLE_RATE`.
- **Prompts**: não logar texto livre com PII; preferir **hash SHA-256** do prompt/resposta e `correlation_id` (extensão futura nos interceptores).
- **Alertas**: configurar canais (Slack/Discord/e-mail) para taxas de erro em workers de import e rotas `/ai/*` quando existirem em produção.
