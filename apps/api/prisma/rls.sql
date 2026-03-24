-- Políticas RLS opcionais (defesa em profundidade).
-- A aplicação Nest filtra sempre por organization_id; este script reforça no Postgres.
-- Para aplicar: executar manualmente após migrações ou integrar num job de deploy.
-- Nota: com connection pooling, set_config deve ser usado no mesmo pedido/transação que as queries.

ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Transaction" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrganizationMember" ENABLE ROW LEVEL SECURITY;

-- IDs da app são TEXT (uuid em string); comparar como texto.
CREATE POLICY account_org_isolation ON "Account"
  FOR ALL
  USING ("organization_id" = current_setting('app.current_organization_id', true));

CREATE POLICY category_org_isolation ON "Category"
  FOR ALL
  USING ("organization_id" = current_setting('app.current_organization_id', true));

CREATE POLICY transaction_org_isolation ON "Transaction"
  FOR ALL
  USING ("organization_id" = current_setting('app.current_organization_id', true));

CREATE POLICY member_org_isolation ON "OrganizationMember"
  FOR ALL
  USING ("organization_id" = current_setting('app.current_organization_id', true));

ALTER TABLE "TransactionAttachment" ENABLE ROW LEVEL SECURITY;
CREATE POLICY transaction_attachment_org_isolation ON "TransactionAttachment"
  FOR ALL
  USING ("organization_id" = current_setting('app.current_organization_id', true));

ALTER TABLE "ImportJob" ENABLE ROW LEVEL SECURITY;
CREATE POLICY import_job_org_isolation ON "ImportJob"
  FOR ALL
  USING ("organization_id" = current_setting('app.current_organization_id', true));
