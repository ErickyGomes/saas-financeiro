"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { apiFetch, getStoredOrganizationId, getStoredToken } from "@/lib/api";
import { useHasMounted } from "@/lib/use-has-mounted";

export default function OrgSettingsPage() {
  const qc = useQueryClient();
  const mounted = useHasMounted();
  const orgQ = useQuery({
    queryKey: ["org-current"],
    queryFn: () =>
      apiFetch<{ id: string; name: string; timezone: string; role: string }>("/organizations/current"),
    enabled: mounted && !!getStoredToken() && !!getStoredOrganizationId()
  });

  const membersQ = useQuery({
    queryKey: ["org-members"],
    queryFn: () =>
      apiFetch<{ id: string; role: string; user: { email: string; name: string | null } }[]>(
        "/organizations/current/members"
      ),
    enabled: mounted && !!getStoredToken() && !!getStoredOrganizationId()
  });

  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const save = async () => {
    setMsg(null);
    await apiFetch("/organizations/current/settings", {
      method: "PATCH",
      json: { name: name || undefined, timezone: timezone || undefined }
    });
    await qc.invalidateQueries({ queryKey: ["org-current"] });
    setMsg("Guardado.");
  };

  const invite = async () => {
    setMsg(null);
    const res = await apiFetch<{ token: string; devNote?: string }>("/organizations/current/invites", {
      method: "POST",
      json: { email: inviteEmail }
    });
    setMsg(`Convite criado. Token (dev): ${res.token}`);
  };

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Configuração da organização</h1>
      {orgQ.data?.role !== "ADMIN" && (
        <p className="text-sm text-amber-700">Apenas administradores podem alterar definições e convites.</p>
      )}

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold text-foreground">Dados</h2>
        <p className="text-sm text-muted">Nome actual: {orgQ.data?.name}</p>
        <input
          className="input-field"
          placeholder="Novo nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="input-field"
          placeholder="Timezone IANA (ex. America/Sao_Paulo)"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
        />
        {orgQ.data?.role === "ADMIN" && (
          <button type="button" onClick={() => save()} className="btn-primary">
            Guardar
          </button>
        )}
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-semibold text-foreground">Membros</h2>
        <ul className="space-y-2 text-sm">
          {membersQ.data?.map((m) => (
            <li key={m.id} className="flex justify-between gap-4 border-b border-border-subtle py-2 last:border-0">
              <span className="text-foreground">{m.user.email}</span>
              <span className="text-muted">{m.role}</span>
            </li>
          ))}
        </ul>
      </section>

      {orgQ.data?.role === "ADMIN" && (
        <section className="card space-y-3 p-5">
          <h2 className="font-semibold text-foreground">Convite (stub e-mail)</h2>
          <input
            className="input-field"
            type="email"
            placeholder="email@convidado.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
          />
          <button type="button" onClick={() => invite()} className="btn-secondary">
            Criar convite
          </button>
        </section>
      )}

      {msg && <p className="text-sm text-positive">{msg}</p>}
    </main>
  );
}
