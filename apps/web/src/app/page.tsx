import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas p-8">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">SaaS Fluxo de Caixa</h1>
      <p className="max-w-md text-center text-muted">
        Monorepo Nest + Next + Ollama. Inicie sessão para ver o dashboard e resumos com IA.
      </p>
      <Link className="btn-primary px-6 py-2.5" href="/login">
        Entrar
      </Link>
    </main>
  );
}
