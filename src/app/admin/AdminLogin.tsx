"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Snowflake } from "lucide-react";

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
      setError("Senha incorreta.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-forest p-12 text-cream lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-cream/10 text-mango">
            <Snowflake className="h-6 w-6" />
          </span>
          <span className="text-2xl font-bold tracking-tight">SARDEMIX</span>
        </div>
        <div className="max-w-md">
          <p className="text-sm font-semibold uppercase tracking-widest text-mango">Área da empresa</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight">
            Seu catálogo, seus pedidos, em um só lugar.
          </h1>
        </div>
        <p className="text-base text-cream/60">Junqueirópolis/SP</p>
      </div>

      <div className="flex flex-col justify-center bg-cream px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="inline-flex items-center gap-2 text-base font-semibold text-forest/60 hover:text-forest">
            <ArrowLeft className="h-4 w-4" /> Voltar ao catálogo
          </Link>
          <h2 className="mt-10 text-3xl font-bold text-forest">Entrar no painel</h2>
          <p className="mt-2 text-base text-forest/60">Acesso exclusivo da equipe Sardemix.</p>

          <form onSubmit={submit} className="mt-8">
            <label htmlFor="admin-password" className="block text-base font-semibold text-forest">
              Senha
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              className="mt-2 h-13 w-full rounded-xl border border-forest/20 bg-white px-4 text-base outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/10"
            />
            {error && <p className="mt-3 text-base font-semibold text-coral" role="alert">{error}</p>}
            <button
              type="submit"
              disabled={loading || !password}
              className="mt-6 h-13 w-full rounded-xl bg-forest text-base font-bold text-cream transition hover:bg-forest-deep disabled:opacity-50"
            >
              {loading ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
