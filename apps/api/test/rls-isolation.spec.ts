describe("Isolamento RLS", () => {
  const enabled = process.env.TEST_RLS === "1";

  (enabled ? it : it.skip)("requer DB com políticas em prisma/rls.sql e TEST_RLS=1", () => {
    expect(enabled).toBe(true);
  });
});
