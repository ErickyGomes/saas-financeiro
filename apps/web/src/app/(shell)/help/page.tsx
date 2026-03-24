const topics = [
  {
    title: "Contas e saldo inicial",
    body: "Crie contas em Categorias/Contas (API). Defina saldo inicial e data de corte para relatórios coerentes."
  },
  {
    title: "Pendente vs Efetivado",
    body: "Lançamentos podem estar PENDING ou CLEARED para separar previsão de fluxo da conciliação bancária."
  },
  {
    title: "Importação OFX/CSV",
    body: "Use POST /imports/jobs com o caminho no storage após upload assinado (GCS). Worker e DLQ são stubs documentados no README."
  },
  {
    title: "IA e limites",
    body: "Agregados SQL primeiro; Ollama só vê totais. Flags globais e por tenant em GET /ai/flags. Kill switch: AI_KILL_SWITCH=1."
  },
  {
    title: "Fuso horário",
    body: "organization.timezone define limites de período nos resumos. No cliente, use date-fns-tz para apresentação."
  }
];

export default function HelpPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Centro de ajuda</h1>
      <p className="text-sm text-muted">
        Artigos versionados no repositório em{" "}
        <code className="rounded bg-nav-hover px-1 text-foreground">docs/help/</code> (extensão futura); abaixo um
        resumo MVP.
      </p>
      <ul className="space-y-4">
        {topics.map((t) => (
          <li key={t.title} className="card p-5">
            <h2 className="font-semibold text-accent">{t.title}</h2>
            <p className="mt-2 text-sm text-muted">{t.body}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
