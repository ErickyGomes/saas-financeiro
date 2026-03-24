"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useUiStore } from "@/stores/ui";

export default function OnboardingPage() {
  const { tourDismissed, initFromStorage, dismissTour } = useUiStore();

  useEffect(() => {
    initFromStorage();
  }, [initFromStorage]);

  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Primeiros passos</h1>
      <p className="text-sm text-muted">
        Wizard mínimo: siga os passos e use a navegação lateral para completar a configuração.
      </p>
      <ol className="list-inside list-decimal space-y-3 text-foreground">
        <li>
          <Link
            className="text-accent hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            href="/settings/org"
          >
            Configurar organização e fuso
          </Link>
        </li>
        <li>Criar contas e categorias (via API ou futuro formulário dedicado).</li>
        <li>
          <Link
            className="text-accent hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            href="/transactions"
          >
            Rever lançamentos
          </Link>{" "}
          ou importar extrato (stub).
        </li>
        <li>
          <Link
            className="text-accent hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            href="/dashboard"
          >
            Abrir dashboard e IA
          </Link>
          .
        </li>
      </ol>
      <div className="card flex flex-col gap-2 p-5">
        <p className="text-sm text-muted">
          Tour: {tourDismissed ? "oculto (localStorage)." : "visível nesta sessão."}
        </p>
        <button type="button" onClick={() => dismissTour()} className="btn-secondary self-start">
          Não mostrar checklist de novo
        </button>
      </div>
    </main>
  );
}
