export type CategoryAgg = { name: string; type: string; totalCents: number };

export type SummaryLike = {
  totalIncomeCents: number;
  totalExpenseCents: number;
  netResultCents: number;
  byCategory: CategoryAgg[];
};

/** Mantém top-N categorias por |totalCents| e agrupa o resto em "Outros". */
export function truncateAggregatesTopN(summary: SummaryLike, maxCategories: number): SummaryLike {
  if (summary.byCategory.length <= maxCategories) {
    return summary;
  }
  const sorted = [...summary.byCategory].sort(
    (a, b) => Math.abs(b.totalCents) - Math.abs(a.totalCents)
  );
  const top = sorted.slice(0, maxCategories);
  const rest = sorted.slice(maxCategories);
  const otherCents = rest.reduce((acc, c) => acc + c.totalCents, 0);
  const byCategory =
    otherCents !== 0
      ? [...top, { name: "Outros", type: "EXPENSE", totalCents: otherCents }]
      : top;
  return { ...summary, byCategory };
}
