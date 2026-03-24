# Moeda no MVP

- **Armazenamento**: valores em **centavos** (`amountCents`, `openingBalanceCents`) e `currency_code` ISO 4217 nas contas e lançamentos.
- **Decisão de produto**: o MVP assume **multi-moeda no schema**, mas **sem conversão cambial**. Transferências entre contas exigem a **mesma moeda**.
- **Importação OFX/CSV**: quando existir parser completo, validar a moeda do ficheiro contra a política da organização; rejeitar ou pedir confirmação se incompatível (ver `import` e variável futura `MVP_SINGLE_CURRENCY`).
