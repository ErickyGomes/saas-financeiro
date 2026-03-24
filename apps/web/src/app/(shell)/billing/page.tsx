"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch, getStoredOrganizationId, getStoredToken } from "@/lib/api";
import { useHasMounted } from "@/lib/use-has-mounted";

export default function BillingPage() {
  const mounted = useHasMounted();
  const planQ = useQuery({
    queryKey: ["billing-plan"],
    queryFn: () =>
      apiFetch<{
        planName: string;
        status: string;
        aiPromptsLimit: number;
        aiPromptsUsed: number;
        stripeCustomerPortalUrl: string | null;
        devNote?: string;
      }>("/billing/plan"),
    enabled: mounted && !!getStoredToken() && !!getStoredOrganizationId()
  });

  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Faturamento</h1>
      {planQ.isLoading && <p className="text-sm text-muted">A carregar…</p>}
      {planQ.data && (
        <div className="card space-y-3 p-5">
          <p className="text-foreground">
            Plano: <strong>{planQ.data.planName}</strong> — {planQ.data.status}
          </p>
          <p className="text-sm text-muted">
            IA (stub): {planQ.data.aiPromptsUsed} / {planQ.data.aiPromptsLimit} prompts
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-border-subtle">
            <div
              className="h-full rounded-full bg-accent transition-[width]"
              style={{
                width: `${Math.min(100, (planQ.data.aiPromptsUsed / Math.max(1, planQ.data.aiPromptsLimit)) * 100)}%`
              }}
            />
          </div>
          <button type="button" disabled className="btn-secondary cursor-not-allowed opacity-60">
            Upgrade (Stripe em breve)
          </button>
          {planQ.data.devNote && <p className="text-xs text-muted">{planQ.data.devNote}</p>}
        </div>
      )}
    </main>
  );
}
