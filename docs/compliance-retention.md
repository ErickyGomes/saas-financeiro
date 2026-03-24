# Retenção e LGPD (stubs)

- **Takeout**: `POST /organizations/current/takeout-request` regista pedido (stub); produção deve gerar ZIP/JSON assíncrono e URL temporária (GCS).
- **Purge**: `POST /organizations/current/purge-request` agenda anonimização/hard delete após período legal (stub).
- Documentar base legal, prazos e responsável pelo restore em runbook interno.
