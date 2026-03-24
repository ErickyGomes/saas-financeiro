# Deploy GCP (checklist)

- **Cloud Run**: API Nest + Web Next (imagens separadas ou BFF); healthchecks `/health`.
- **Cloud SQL (Postgres)**: backups + **PITR**; sem exposição pública.
- **GCS**: prefixos `imports/` e `attachments/`; IAM mínimo.
- **Memorystore (Redis)**: cache de relatórios + opcional filas.
- **Ollama**: serviço dedicado com **min-instances** se cold start for inaceitável; timeouts alinhados a `OLLAMA_REQUEST_TIMEOUT_MS`.
- **Secrets**: Secret Manager (`JWT_SECRET`, `DATABASE_URL`, chaves Stripe, `SENTRY_DSN`).
- **Cloud Build**: build por branch; migrações com padrão **Expand–Contract**.
