"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { apiFetch, downloadReportCsv, getStoredOrganizationId, getStoredToken } from "@/lib/api";
import { useHasMounted } from "@/lib/use-has-mounted";

function money(cents: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}

export default function ReportsPage() {
  const mounted = useHasMounted();
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));

  const rangeIso = useMemo(() => {
    return { from: `${from}T00:00:00.000Z`, to: `${to}T23:59:59.999Z` };
  }, [from, to]);

  const dreQ = useQuery({
    queryKey: ["dre", from, to],
    queryFn: () =>
      apiFetch<{
        kind: string;
        totalIncomeCents: number;
        totalExpenseCents: number;
        netResultCents: number;
        byCategory: { name: string; totalCents: number }[];
        timezone?: string;
      }>(`/reports/dre?from=${encodeURIComponent(rangeIso.from)}&to=${encodeURIComponent(rangeIso.to)}`),
    enabled: mounted && !!getStoredToken() && !!getStoredOrganizationId()
  });

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Relatórios</h1>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs text-muted">De</label>
          <input
            type="date"
            className="input-field"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Até</label>
          <input
            type="date"
            className="input-field"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <button type="button" className="btn-secondary" onClick={() => downloadReportCsv(rangeIso.from, rangeIso.to)}>
          Exportar CSV
        </button>
      </div>

      {dreQ.isLoading && <p className="text-sm text-muted">A carregar DRE simplificado…</p>}
      {dreQ.data && (
        <section className="card space-y-4 p-5">
          <p className="text-sm text-muted">Cache Redis por tenant quando `REDIS_URL` está definido.</p>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted">Receitas</p>
              <p className="text-xl font-semibold tabular-nums text-income">{money(dreQ.data.totalIncomeCents)}</p>
            </div>
            <div>
              <p className="text-sm text-muted">Despesas</p>
              <p className="text-xl font-semibold tabular-nums text-expense">{money(dreQ.data.totalExpenseCents)}</p>
            </div>
            <div>
              <p className="text-sm text-muted">Resultado</p>
              <p className="text-xl font-semibold tabular-nums text-foreground">{money(dreQ.data.netResultCents)}</p>
            </div>
          </div>
          <h2 className="font-semibold text-foreground">Por categoria</h2>
          <ul className="divide-y divide-border-subtle">
            {dreQ.data.byCategory.map((c) => (
              <li key={c.name} className="flex justify-between gap-4 py-2 text-sm">
                <span className="text-foreground">{c.name}</span>
                <span className="tabular-nums font-medium">{money(c.totalCents)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
