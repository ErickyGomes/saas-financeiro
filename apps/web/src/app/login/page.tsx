"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiFetch } from "@/lib/api";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

type Form = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    const res = await apiFetch<{
      token: string;
      organizationId: string | null;
    }>("/auth/login", { method: "POST", json: data });
    window.localStorage.setItem("access_token", res.token);
    if (res.organizationId) {
      window.localStorage.setItem("organization_id", res.organizationId);
    }
    router.push("/dashboard");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas p-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="card w-full max-w-sm space-y-4 p-6"
      >
        <h1 className="text-xl font-semibold text-foreground">Iniciar sessão</h1>
        <div>
          <label className="mb-1 block text-sm text-muted">Email</label>
          <input
            className="input-field"
            type="email"
            autoComplete="email"
            {...register("email")}
          />
          {errors.email && <p className="mt-1 text-sm text-negative">{errors.email.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted">Palavra-passe</label>
          <input
            className="input-field"
            type="password"
            autoComplete="current-password"
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-negative">{errors.password.message}</p>
          )}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-50">
          {isSubmitting ? "A entrar…" : "Entrar"}
        </button>
        <p className="text-sm text-muted">
          Demo: <code className="rounded bg-nav-hover px-1 text-foreground">demo@example.com</code> /{" "}
          <code className="rounded bg-nav-hover px-1 text-foreground">password12345</code>
        </p>
        <Link
          href="/"
          className="block text-center text-sm text-accent hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Voltar
        </Link>
      </form>
    </main>
  );
}
