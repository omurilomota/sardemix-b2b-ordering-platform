"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Senha incorreta. Tente novamente.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mt-8 max-w-md rounded-xl border border-forest/10 bg-white p-8">
      <span className="grid h-12 w-12 place-items-center rounded-lg bg-forest text-mango"><Lock className="h-5 w-5" /></span>
      <h2 className="mt-4 text-xl font-bold text-forest">Acesso restrito</h2>
      <p className="mt-1 text-sm text-forest/60">
        Autenticação verificada no servidor (cookie httpOnly). A senha é definida pela variável
        de ambiente <code className="rounded bg-cream-dark px-1">ADMIN_PASSWORD</code>.
      </p>
      <label htmlFor="admin-password" className="mt-5 block text-sm font-semibold text-forest">Senha da empresa</label>
      <input
        id="admin-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1 w-full rounded-xl border border-forest/20 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
      />
      {error && <p className="mt-2 text-sm font-semibold text-coral" role="alert">{error}</p>}
      <button type="submit" disabled={loading} className="mt-5 w-full rounded-lg bg-forest py-3 font-bold text-cream disabled:opacity-50">
        {loading ? "Verificando…" : "Entrar no painel"}
      </button>
    </form>
  );
}
