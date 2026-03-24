"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { apiFetch, getStoredToken } from "@/lib/api";
import { useHasMounted } from "@/lib/use-has-mounted";

export default function ProfilePage() {
  const qc = useQueryClient();
  const mounted = useHasMounted();
  const meQ = useQuery({
    queryKey: ["me"],
    queryFn: () =>
      apiFetch<{
        id: string;
        email: string;
        name: string | null;
        themePreference: string | null;
        locale: string | null;
      }>("/users/me"),
    enabled: mounted && !!getStoredToken()
  });

  const [name, setName] = useState("");
  const [theme, setTheme] = useState("system");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (meQ.data) {
      setName(meQ.data.name ?? "");
      setTheme(meQ.data.themePreference ?? "system");
    }
  }, [meQ.data]);

  const save = async () => {
    setMsg(null);
    await apiFetch("/users/me", {
      method: "PATCH",
      json: { name, themePreference: theme }
    });
    await qc.invalidateQueries({ queryKey: ["me"] });
    setMsg("Perfil actualizado.");
  };

  const changePw = async () => {
    setMsg(null);
    await apiFetch("/users/me/password", {
      method: "PATCH",
      json: { currentPassword: currentPw, newPassword: newPw }
    });
    setCurrentPw("");
    setNewPw("");
    setMsg("Senha alterada.");
  };

  return (
    <main className="mx-auto max-w-lg space-y-8 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Perfil</h1>
      <p className="text-sm text-muted">{meQ.data?.email}</p>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold text-foreground">Dados</h2>
        <input
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome"
        />
        <label className="block text-sm text-muted">Tema (preferência)</label>
        <select className="input-field" value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value="system">Sistema</option>
          <option value="light">Claro</option>
          <option value="dark">Escuro</option>
        </select>
        <button type="button" onClick={() => save()} className="btn-primary">
          Guardar
        </button>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold text-foreground">Alterar senha</h2>
        <input
          type="password"
          className="input-field"
          placeholder="Senha actual"
          value={currentPw}
          onChange={(e) => setCurrentPw(e.target.value)}
        />
        <input
          type="password"
          className="input-field"
          placeholder="Nova senha (mín. 8)"
          value={newPw}
          onChange={(e) => setNewPw(e.target.value)}
        />
        <button type="button" onClick={() => changePw()} className="btn-secondary">
          Actualizar senha
        </button>
      </section>

      <section className="card p-5 text-sm text-muted">
        <p>
          Convites para outras organizações: use o token recebido por e-mail e{" "}
          <code className="rounded bg-nav-hover px-1 text-foreground">POST /organizations/invites/accept</code> (UI
          mínima — pode estender esta página).
        </p>
      </section>

      {msg && <p className="text-sm text-positive">{msg}</p>}
    </main>
  );
}
