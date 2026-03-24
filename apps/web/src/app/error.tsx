"use client";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas p-8">
      <h1 className="text-xl font-semibold text-foreground">Algo correu mal</h1>
      <p className="max-w-md text-center text-muted">{error.message}</p>
      <button type="button" onClick={() => reset()} className="btn-primary">
        Tentar novamente
      </button>
    </main>
  );
}
