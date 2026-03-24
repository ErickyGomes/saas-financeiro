# RLS (PostgreSQL) e pool de ligações

1. Aplicação Nest filtra sempre por `organization_id`.
2. Script opcional: `apps/api/prisma/rls.sql` (políticas por `current_setting('app.current_organization_id', true)`).
3. **Pool**: `set_config` deve correr na **mesma ligação/sessão** que as queries — com PgBouncer em modo *transaction*, RLS por sessão pode falhar; usar *session* ou documentar excepção.
4. `PrismaService.setSessionOrganizationId` existe para extensão futura (interceptor/transacção por pedido).
5. Testes manuais: `TEST_RLS=1` + migração RLS aplicada; caso contrário os testes de isolamento podem ficar `skipped`.
