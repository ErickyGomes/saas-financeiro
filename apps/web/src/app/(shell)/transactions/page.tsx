"use client";

import { useQuery } from "@tanstack/react-query";
import { formatInTimeZone } from "date-fns-tz";
import { useMemo, useState } from "react";
import { apiFetch, getStoredOrganizationId, getStoredToken } from "@/lib/api";
import { useHasMounted } from "@/lib/use-has-mounted";

const TX_TAKE = 200;

export type TransactionRow = {
  id: string;
  occurredAt: string;
  amountCents: number;
  currencyCode: string;
  description: string;
  reconciliationStatus: string;
  category: { id: string; name: string; type: string } | null;
  account: { id: string; name: string } | null;
};

function money(cents: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(cents / 100);
}

function defaultRangeYmd(): { fromYmd: string; toYmd: string } {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 29);
  const ymd = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { fromYmd: ymd(from), toYmd: ymd(to) };
}

function buildTransactionsPath(filters: {
  fromYmd: string;
  toYmd: string;
  direction: "" | "income" | "expense";
  categoryId: string;
}) {
  const sp = new URLSearchParams();
  sp.set("from", filters.fromYmd);
  sp.set("to", filters.toYmd);
  sp.set("take", String(TX_TAKE));
  if (filters.direction) sp.set("direction", filters.direction);
  if (filters.categoryId) sp.set("categoryId", filters.categoryId);
  return `/transactions?${sp.toString()}`;
}

function statusLabel(status: string): string {
  if (status === "CLEARED") return "Efetivado";
  if (status === "PENDING") return "Pendente";
  return status;
}

export default function TransactionsPage() {
  const mounted = useHasMounted();
  const orgId = getStoredOrganizationId();

  const initialRange = useMemo(() => defaultRangeYmd(), []);
  const [fromYmd, setFromYmd] = useState(initialRange.fromYmd);
  const [toYmd, setToYmd] = useState(initialRange.toYmd);
  const [direction, setDirection] = useState<"" | "income" | "expense">("");
  const [categoryId, setCategoryId] = useState("");

  const orgQ = useQuery({
    queryKey: ["org-current"],
    queryFn: () => apiFetch<{ timezone: string }>("/organizations/current"),
    enabled: mounted && !!getStoredToken() && !!orgId
  });

  const categoriesQ = useQuery({
    queryKey: ["categories", orgId],
    queryFn: () =>
      apiFetch<{ id: string; name: string; type: string }[]>("/categories"),
    enabled: mounted && !!getStoredToken() && !!orgId
  });

  const txPath = useMemo(
    () => buildTransactionsPath({ fromYmd, toYmd, direction, categoryId }),
    [fromYmd, toYmd, direction, categoryId]
  );

  const txQ = useQuery({
    queryKey: ["transactions", orgId, fromYmd, toYmd, direction, categoryId, TX_TAKE],
    queryFn: () => apiFetch<TransactionRow[]>(txPath),
    enabled: mounted && !!getStoredToken() && !!orgId
  });

  const tz = orgQ.data?.timezone ?? "UTC";

  const resetFilters = () => {
    const r = defaultRangeYmd();
    setFromYmd(r.fromYmd);
    setToYmd(r.toYmd);
    setDirection("");
    setCategoryId("");
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Lançamentos</h1>
      <p className="text-sm text-muted">
        Datas em <strong className="text-foreground">{tz}</strong> (date-fns-tz no cliente).
      </p>

      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div>
          <label className="mb-1 block text-xs text-muted">De</label>
          <input
            type="date"
            className="input-field w-auto min-w-[10rem]"
            value={fromYmd}
            onChange={(e) => setFromYmd(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Até</label>
          <input
            type="date"
            className="input-field w-auto min-w-[10rem]"
            value={toYmd}
            onChange={(e) => setToYmd(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Tipo</label>
          <select
            className="input-field w-auto min-w-[10rem]"
            value={direction}
            onChange={(e) => setDirection(e.target.value as "" | "income" | "expense")}
          >
            <option value="">Todos</option>
            <option value="income">Entradas</option>
            <option value="expense">Saídas</option>
          </select>
        </div>
        <div className="min-w-[12rem] flex-1">
          <label className="mb-1 block text-xs text-muted">Categoria</label>
          <select
            className="input-field w-full"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Todas</option>
            {categoriesQ.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type === "INCOME" ? "Receita" : "Despesa"})
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn-secondary" onClick={resetFilters}>
          Limpar filtros
        </button>
      </div>

      {txQ.isLoading && <p className="text-sm text-muted">A carregar…</p>}
      {txQ.error && <p className="text-sm text-negative">Erro ao carregar lista.</p>}
      {txQ.data && txQ.data.length === 0 && (
        <p className="text-sm text-muted">Nenhum lançamento com estes filtros.</p>
      )}
      <ul className="card divide-y divide-border-subtle overflow-hidden" role="list">
        {txQ.data?.map((t) => (
          <li
            key={t.id}
            className="flex flex-col gap-2 bg-surface px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
            role="listitem"
          >
            <span className="w-44 shrink-0 text-sm text-muted">
              {formatInTimeZone(new Date(t.occurredAt), tz, "dd/MM/yyyy HH:mm")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground">{t.description || "—"}</p>
              <p className="text-xs text-muted">
                {[t.category?.name, t.account?.name].filter(Boolean).join(" · ") || "—"}
              </p>
            </div>
            <div className="flex flex-col items-end gap-0.5 sm:shrink-0">
              <span
                className={`font-semibold tabular-nums ${t.amountCents >= 0 ? "text-income" : "text-expense"}`}
              >
                {t.amountCents >= 0 ? "+" : ""}
                {money(t.amountCents, t.currencyCode)}
              </span>
              <span
                className={`text-xs ${
                  t.reconciliationStatus === "CLEARED" ? "text-positive" : "text-expense"
                }`}
              >
                {statusLabel(t.reconciliationStatus)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
