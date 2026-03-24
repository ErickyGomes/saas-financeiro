"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  apiFetch,
  getStoredOrganizationId,
  getStoredToken,
  postAiAskStream
} from "@/lib/api";
import { useHasMounted } from "@/lib/use-has-mounted";

function money(cents: number, currency = "BRL") {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(cents / 100);
}

function CategoryBarChart({ rows }: { rows: { name: string; totalCents: number }[] }) {
  const sorted = useMemo(() => {
    return [...rows]
      .sort((a, b) => Math.abs(b.totalCents) - Math.abs(a.totalCents))
      .slice(0, 8);
  }, [rows]);

  const max = Math.max(...sorted.map((d) => Math.abs(d.totalCents)), 1);

  if (sorted.length === 0) {
    return <p className="text-sm text-muted">Sem dados de categorias neste período.</p>;
  }

  return (
    <div className="mt-4 flex min-h-[200px] items-end justify-stretch gap-2 border-t border-border-subtle pt-4">
      {sorted.map((c) => {
        const pct = (Math.abs(c.totalCents) / max) * 100;
        const isExpense = c.totalCents < 0;
        return (
          <div key={c.name} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className="flex h-36 w-full flex-col justify-end rounded-t-md bg-border-subtle px-0.5">
              <div
                className={`w-full min-h-[4px] rounded-t-md transition-[height] duration-300 ${
                  isExpense ? "bg-expense" : "bg-income"
                }`}
                style={{ height: `${Math.max(pct, 2)}%` }}
                title={`${c.name}: ${money(c.totalCents)}`}
              />
            </div>
            <span className="line-clamp-2 w-full text-center text-[11px] leading-tight text-muted">{c.name}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function DashboardPage() {
  const mounted = useHasMounted();
  const [question, setQuestion] = useState("Quanto gastei com alimentação neste período?");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [streamLog, setStreamLog] = useState<string>("");

  const range = useMemo(() => {
    const to = new Date();
    const from = new Date();
    from.setMonth(from.getMonth() - 1);
    return { from: from.toISOString(), to: to.toISOString() };
  }, []);

  const summaryQuery = useQuery({
    queryKey: ["summary", range.from, range.to],
    queryFn: () =>
      apiFetch<{
        totalIncomeCents: number;
        totalExpenseCents: number;
        netResultCents: number;
        byCategory: { name: string; totalCents: number }[];
      }>(`/transactions/summary?from=${encodeURIComponent(range.from)}&to=${encodeURIComponent(range.to)}`),
    enabled: mounted && !!getStoredToken() && !!getStoredOrganizationId()
  });

  const ask = async () => {
    setAiAnswer(null);
    const res = await apiFetch<{ answer: string }>("/ai/ask", {
      method: "POST",
      json: { question, from: range.from, to: range.to }
    });
    setAiAnswer(res.answer);
  };

  const askStream = async () => {
    setAiAnswer(null);
    setStreamLog("");
    try {
      await postAiAskStream(question, range.from, range.to, (ev) => {
        if (ev.type === "summary") {
          setStreamLog((s) => s + "[agregados recebidos] ");
        }
        if (ev.type === "done" && ev.answer) {
          setAiAnswer(ev.answer);
        }
        if (ev.type === "error") {
          setStreamLog((s) => s + (ev.message ?? "erro"));
        }
      });
    } catch (e) {
      setStreamLog(String(e));
    }
  };

  const net = summaryQuery.data?.netResultCents;
  const netPositive = net !== undefined && net >= 0;

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-sm text-muted">Fuso da org aplicado nos resumos (API)</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5 transition-shadow hover:shadow-card-hover">
          <p className="text-sm font-medium text-muted">Receitas (30d)</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-income">
            {summaryQuery.data ? money(summaryQuery.data.totalIncomeCents) : "—"}
          </p>
          <div className="mt-3 h-1 w-12 rounded-full bg-income-soft" aria-hidden />
        </div>
        <div className="card p-5 transition-shadow hover:shadow-card-hover">
          <p className="text-sm font-medium text-muted">Despesas (30d)</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-expense">
            {summaryQuery.data ? money(summaryQuery.data.totalExpenseCents) : "—"}
          </p>
          <div className="mt-3 h-1 w-12 rounded-full bg-expense-soft" aria-hidden />
        </div>
        <div className="card p-5 transition-shadow hover:shadow-card-hover">
          <p className="text-sm font-medium text-muted">Resultado</p>
          <p
            className={`mt-2 text-2xl font-semibold tabular-nums ${
              net === undefined ? "text-foreground" : netPositive ? "text-positive" : "text-negative"
            }`}
          >
            {summaryQuery.data ? money(summaryQuery.data.netResultCents) : "—"}
          </p>
          <div
            className={`mt-3 h-1 w-12 rounded-full ${netPositive ? "bg-accent-soft" : "bg-expense-soft"}`}
            aria-hidden
          />
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold text-foreground">Por categoria</h2>
        <p className="mt-1 text-sm text-muted">Totais no período e vista rápida em barras</p>
        {summaryQuery.isLoading && <p className="mt-4 text-sm text-muted">A carregar…</p>}
        {summaryQuery.error && (
          <p className="mt-4 text-sm text-negative">
            Erro ao carregar. Confirme sessão e cabeçalho de organização.
          </p>
        )}
        {summaryQuery.data && (
          <>
            <CategoryBarChart rows={summaryQuery.data.byCategory} />
            <ul className="mt-6 divide-y divide-border-subtle">
              {summaryQuery.data.byCategory.map((c) => (
                <li key={c.name} className="flex justify-between gap-4 py-3 text-sm">
                  <span className="text-foreground">{c.name}</span>
                  <span className="tabular-nums font-medium text-foreground">{money(c.totalCents)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="card p-5 space-y-4">
        <h2 className="font-semibold text-foreground">Pergunta em linguagem natural (Ollama)</h2>
        <textarea
          className="input-field min-h-[88px] resize-y"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => ask()} className="btn-primary">
            Perguntar à IA
          </button>
          <button type="button" onClick={() => askStream()} className="btn-secondary">
            Resumo com SSE
          </button>
        </div>
        {streamLog && <p className="text-xs text-muted">{streamLog}</p>}
        {aiAnswer && (
          <p className="whitespace-pre-wrap border-t border-border-subtle pt-4 text-sm text-foreground">{aiAnswer}</p>
        )}
      </section>
    </main>
  );
}
