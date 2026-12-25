"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, Trash2, RefreshCw } from "lucide-react";

type Tab = "produtos" | "categorias" | "pedidos" | "config";

interface AdminProduct {
  id: number; name: string; slug: string; categoryId: number | null;
  description: string | null; imageUrl: string | null; featured: boolean; active: boolean;
  variants: Array<{
    id: number; flavor: string; presentation: string; weightVolume: string | null;
    unit: string; qtyPerBox: number | null; minQty: number; packMultiple: number;
    priceMode: string; priceCents: number | null; availability: string;
  }>;
}
interface AdminCategory { id: number; name: string; slug: string; description: string | null }
interface AdminOrder {
  id: number; buyerName: string; buyerPhone: string; buyerCompany: string | null;
  buyerCity: string | null; notes: string | null; items: Array<{ productName: string; flavor: string; presentation: string; qty: number; unit: string }>;
  createdAt: string;
}

const inputCls = "w-full rounded-xl border border-forest/20 bg-white px-3 py-2 text-sm outline-none focus:border-forest";
const labelCls = "block text-xs font-bold uppercase tracking-wide text-forest/60";

export function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("produtos");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [p, o, s] = await Promise.all([
      fetch("/api/admin/products").then((r) => r.json()),
      fetch("/api/admin/orders").then((r) => r.json()),
      fetch("/api/admin/settings").then((r) => r.json()),
    ]);
    if (p.products) { setProducts(p.products); setCategories(p.categories ?? []); }
    if (Array.isArray(o)) setOrders(o);
    if (s && !s.error) setSettings(s);
    setLoading(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial assíncrona dos dados do painel
  useEffect(() => { load(); }, [load]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  function flash(text: string) {
    setMsg(text);
    setTimeout(() => setMsg(""), 3000);
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    flash(res.ok ? "Configurações salvas." : data.error ?? "Erro ao salvar.");
  }

  async function createCategory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget; // fica nulo no evento após um await
    const fd = new FormData(form);
    setBusy(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: fd.get("name"), slug: fd.get("slug"), description: fd.get("description") }),
    });
    if (res.ok) { form.reset(); flash("Categoria criada."); await load(); }
    else flash((await res.json().catch(() => ({}))).error ?? "Erro ao salvar. Verifique se o slug já existe.");
    setBusy(false);
  }

  async function createProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget; // fica nulo no evento após um await
    const fd = new FormData(form);
    setBusy(true);
    const variants = [{
      flavor: fd.get("flavor"), presentation: fd.get("presentation"),
      weightVolume: fd.get("weightVolume"), unit: fd.get("unit") || "un",
      qtyPerBox: fd.get("qtyPerBox") || null, minQty: fd.get("minQty") || 1,
      packMultiple: fd.get("packMultiple") || 1, priceMode: "consulta", availability: fd.get("availability") || "disponivel",
    }];
    const res = await fetch("/api/admin/products", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"), slug: fd.get("slug"), categoryId: fd.get("categoryId") || null,
        description: fd.get("description"), imageUrl: fd.get("imageUrl"),
        featured: fd.get("featured") === "on", active: true, variants,
      }),
    });
    if (res.ok) { form.reset(); flash("Produto criado."); await load(); }
    else flash((await res.json().catch(() => ({}))).error ?? "Erro ao salvar. Verifique se o slug já existe.");
    setBusy(false);
  }

  async function toggleProduct(p: AdminProduct, field: "featured" | "active") {
    const apply = (value: boolean) =>
      setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, [field]: value } : x)));
    apply(!p[field]); // atualiza a tela na hora; desfaz se o servidor recusar
    const res = await fetch("/api/admin/products", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, [field]: !p[field] }),
    }).catch(() => null);
    if (!res?.ok) { apply(p[field]); flash("Não foi possível salvar a alteração."); }
  }

  async function deleteProduct(id: number) {
    if (!confirm("Excluir este produto e suas variações?")) return;
    await fetch("/api/admin/products", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  async function deleteCategory(id: number) {
    if (!confirm("Excluir esta categoria?")) return;
    await fetch("/api/admin/categories", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "produtos", label: "Produtos" },
    { id: "categorias", label: "Categorias" },
    { id: "pedidos", label: "Pedidos recebidos" },
    { id: "config", label: "Configurações" },
  ];

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Seções do painel">
          {tabs.map((t) => (
            <button
              key={t.id} role="tab" aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-11 rounded-lg px-4 py-2 text-sm font-bold ${tab === t.id ? "bg-forest text-cream" : "border border-forest/20 bg-white text-forest"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-forest/20 bg-white px-4 py-2 text-sm font-bold text-forest">
            <RefreshCw className="h-4 w-4" /> Atualizar
          </button>
          <button onClick={logout} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-coral px-4 py-2 text-sm font-bold text-white">
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </div>
      </div>
      {msg && <p className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md shadow-sm rounded-xl bg-mint px-4 py-3 text-sm font-semibold text-forest" role="status">{msg}</p>}
      {loading && <p className="mt-6 text-sm text-forest/60">Carregando…</p>}

      {!loading && tab === "produtos" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[380px_1fr]">
          <form onSubmit={createProduct} className="h-fit rounded-xl border border-forest/10 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><Plus className="h-5 w-5" /> Novo produto</h2>
            <div className="mt-4 space-y-3">
              <div><label className={labelCls} htmlFor="p-name">Nome *</label><input id="p-name" name="name" required className={inputCls} /></div>
              <div><label className={labelCls} htmlFor="p-slug">Slug (URL) *</label><input id="p-slug" name="slug" required className={inputCls} placeholder="sorvete-creme-1-5l" /></div>
              <div><label className={labelCls} htmlFor="p-cat">Categoria</label>
                <select id="p-cat" name="categoryId" className={inputCls}>
                  <option value="">Sem categoria</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div><label className={labelCls} htmlFor="p-desc">Descrição</label><textarea id="p-desc" name="description" rows={2} className={inputCls} /></div>
              <div><label className={labelCls} htmlFor="p-img">URL da foto</label><input id="p-img" name="imageUrl" className={inputCls} placeholder="/fotos/novo.webp" /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className={labelCls} htmlFor="p-flavor">Sabor inicial *</label><input id="p-flavor" name="flavor" required className={inputCls} /></div>
                <div><label className={labelCls} htmlFor="p-pres">Apresentação *</label><input id="p-pres" name="presentation" required className={inputCls} placeholder="Pote 1,5 L" /></div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div><label className={labelCls} htmlFor="p-wv">Peso/Vol.</label><input id="p-wv" name="weightVolume" className={inputCls} /></div>
                <div><label className={labelCls} htmlFor="p-unit">Unidade</label><input id="p-unit" name="unit" className={inputCls} defaultValue="un" /></div>
                <div><label className={labelCls} htmlFor="p-min">Mín.</label><input id="p-min" name="minQty" type="number" min={1} defaultValue={1} className={inputCls} /></div>
                <div><label className={labelCls} htmlFor="p-mult">Múltiplo</label><input id="p-mult" name="packMultiple" type="number" min={1} defaultValue={1} className={inputCls} /></div>
              </div>
              <div><label className={labelCls} htmlFor="p-avail">Disponibilidade</label>
                <select id="p-avail" name="availability" className={inputCls}>
                  <option value="disponivel">Disponível</option>
                  <option value="sob_consulta">Sob consulta</option>
                  <option value="indisponivel">Indisponível</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-forest">
                <input type="checkbox" name="featured" className="h-4 w-4" /> Produto em destaque
              </label>
              <button disabled={busy} className="w-full rounded-lg bg-forest py-3 font-bold text-cream disabled:opacity-50">{busy ? "Salvando…" : "Criar produto"}</button>
            </div>
          </form>

          <div className="space-y-3">
            {products.map((p) => (
              <div key={p.id} className="rounded-xl border border-forest/10 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-forest">{p.name} <span className="text-xs font-normal text-forest/50">/{p.slug}</span></p>
                    <p className="text-xs text-forest/60">{p.variants.length} variação(ões) · {p.featured ? "destaque" : "padrão"} · {p.active ? "ativo" : "inativo"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => toggleProduct(p, "featured")} className="min-h-11 rounded-lg border border-forest/20 px-3 py-1.5 text-xs font-bold text-forest">{p.featured ? "Remover destaque" : "Destacar"}</button>
                    <button onClick={() => toggleProduct(p, "active")} className="min-h-11 rounded-lg border border-forest/20 px-3 py-1.5 text-xs font-bold text-forest">{p.active ? "Desativar" : "Ativar"}</button>
                    <button onClick={() => deleteProduct(p.id)} className="grid h-11 w-11 place-items-center rounded-lg border border-coral/30 text-coral" aria-label={`Excluir ${p.name}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-forest/70">
                  {p.variants.map((v) => (
                    <li key={v.id}>• {v.flavor} — {v.presentation} · mín. {v.minQty} · múltiplo {v.packMultiple} · {v.availability}</li>
                  ))}
                </ul>
              </div>
            ))}
            {products.length === 0 && <p className="text-sm text-forest/60">Nenhum produto cadastrado.</p>}
          </div>
        </div>
      )}

      {!loading && tab === "categorias" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[380px_1fr]">
          <form onSubmit={createCategory} className="h-fit rounded-xl border border-forest/10 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><Plus className="h-5 w-5" /> Nova categoria</h2>
            <div className="mt-4 space-y-3">
              <div><label className={labelCls} htmlFor="c-name">Nome *</label><input id="c-name" name="name" required className={inputCls} /></div>
              <div><label className={labelCls} htmlFor="c-slug">Slug *</label><input id="c-slug" name="slug" required className={inputCls} placeholder="picoles" /></div>
              <div><label className={labelCls} htmlFor="c-desc">Descrição</label><textarea id="c-desc" name="description" rows={2} className={inputCls} /></div>
              <button disabled={busy} className="w-full rounded-lg bg-forest py-3 font-bold text-cream disabled:opacity-50">{busy ? "Salvando…" : "Criar categoria"}</button>
            </div>
          </form>
          <ul className="space-y-3">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl border border-forest/10 bg-white p-5">
                <div><p className="font-bold text-forest">{c.name}</p><p className="text-xs text-forest/60">/{c.slug} · {c.description ?? "—"}</p></div>
                <button onClick={() => deleteCategory(c.id)} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-coral/30 text-coral" aria-label={`Excluir categoria ${c.name}`}><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!loading && tab === "pedidos" && (
        <div className="mt-6 space-y-3">
          {orders.length === 0 && <p className="text-sm text-forest/60">Nenhum pedido recebido ainda. Pedidos enviados pelo WhatsApp aparecem aqui.</p>}
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-forest/10 bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-bold text-forest">#{o.id} — {o.buyerName} · {o.buyerPhone}</p>
                <p className="text-xs text-forest/50">{new Date(o.createdAt).toLocaleString("pt-BR")}</p>
              </div>
              <p className="text-sm text-forest/60">{o.buyerCompany ?? "—"} · {o.buyerCity ?? "—"}</p>
              <ul className="mt-2 space-y-1 text-sm text-forest/75">
                {o.items.map((it, i) => <li key={i}>• {it.productName} ({it.flavor}, {it.presentation}) — {it.qty} {it.unit}</li>)}
              </ul>
              {o.notes && <p className="mt-2 text-sm text-forest/60">Obs.: {o.notes}</p>}
            </div>
          ))}
        </div>
      )}

      {!loading && tab === "config" && (
        <form onSubmit={saveSettings} className="mt-6 max-w-2xl rounded-xl border border-forest/10 bg-white p-6">
          <h2 className="text-lg font-bold text-forest">Informações comerciais</h2>
          <p className="mt-1 text-sm text-forest/60">Exibidas no catálogo, pedido e contato. O WhatsApp é validado antes de salvar.</p>
          <div className="mt-4 space-y-4">
            <div><label className={labelCls} htmlFor="s-wa">WhatsApp oficial (DDD + número)</label>
              <input id="s-wa" value={settings.whatsapp_number ?? ""} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className={inputCls} placeholder="Ex.: 5518999990000" /></div>
            <div><label className={labelCls} htmlFor="s-delivery">Entregas / regiões atendidas</label>
              <textarea id="s-delivery" rows={2} value={settings.delivery_info ?? ""} onChange={(e) => setSettings({ ...settings, delivery_info: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="s-commercial">Condições comerciais</label>
              <textarea id="s-commercial" rows={2} value={settings.commercial_info ?? ""} onChange={(e) => setSettings({ ...settings, commercial_info: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="s-hours">Horário de atendimento</label>
              <input id="s-hours" value={settings.hours ?? ""} onChange={(e) => setSettings({ ...settings, hours: e.target.value })} className={inputCls} /></div>
          </div>
          <button className="mt-5 rounded-lg bg-forest px-6 py-3 font-bold text-cream">Salvar configurações</button>
        </form>
      )}
    </div>
  );
}
