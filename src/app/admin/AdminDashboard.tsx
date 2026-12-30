"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PhotoUpload } from "./PhotoUpload";
import {
  Check, ClipboardList, ExternalLink, Eye, EyeOff, LogOut, Package,
  Pencil, Plus, RefreshCw, Settings, Star, Tags, Trash2, X,
} from "lucide-react";

type Tab = "produtos" | "categorias" | "pedidos" | "config";

interface AdminProduct {
  id: number; name: string; slug: string; categoryId: number | null;
  description: string | null; imageUrl: string | null; featured: boolean; active: boolean;
  variants: Array<{ id: number; flavor: string; presentation: string }>;
}
interface AdminCategory { id: number; name: string; slug: string; description: string | null }
interface AdminOrder {
  id: number; buyerName: string; buyerPhone: string; buyerCompany: string | null;
  buyerCity: string | null; notes: string | null;
  items: Array<{ productName: string; flavor: string; presentation: string; qty: number; unit: string }>;
  createdAt: string;
}

const inputCls =
  "h-12 w-full rounded-xl border border-forest/20 bg-white px-4 text-base text-forest outline-none transition placeholder:text-forest/35 focus:border-forest focus:ring-2 focus:ring-forest/10";
const areaCls =
  "w-full rounded-xl border border-forest/20 bg-white px-4 py-3 text-base text-forest outline-none transition placeholder:text-forest/35 focus:border-forest focus:ring-2 focus:ring-forest/10";

function slugify(value: string): string {
  return value
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog" aria-modal="true" aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-cream p-7 shadow-2xl sm:p-9"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-forest">{title}</h2>
          <button onClick={onClose} aria-label="Fechar" className="grid h-11 w-11 place-items-center rounded-xl text-forest/60 hover:bg-forest/5 hover:text-forest">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-7">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-semibold text-forest/80">{label}</label>
      {children}
    </div>
  );
}

export function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("produtos");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<"product" | "category" | null>(null);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");

  const flash = useCallback((text: string) => {
    setToast(text);
    setTimeout(() => setToast(""), 3000);
  }, []);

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

  async function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/settings", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setBusy(false);
    flash(res.ok ? "Configurações salvas." : "Não foi possível salvar.");
  }

  async function createCategory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    setBusy(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug: slugify(name), description: fd.get("description") }),
    });
    setBusy(false);
    if (res.ok) { setModal(null); flash("Categoria criada."); await load(); }
    else flash("Não foi possível criar a categoria.");
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    setBusy(true);

    let res: Response;
    if (editing) {
      res = await fetch("/api/admin/products", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          name,
          categoryId: fd.get("categoryId") || null,
          description: fd.get("description"),
          imageUrl: fd.get("imageUrl"),
          featured: fd.get("featured") === "on",
        }),
      });
    } else {
      res = await fetch("/api/admin/products", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slugify(name),
          categoryId: fd.get("categoryId") || null,
          description: fd.get("description"),
          imageUrl: fd.get("imageUrl"),
          featured: fd.get("featured") === "on",
          active: true,
          variants: [{
            flavor: fd.get("flavor"),
            presentation: fd.get("presentation"),
            weightVolume: fd.get("weightVolume"),
            unit: fd.get("unit") || "un",
            minQty: fd.get("minQty") || 1,
            packMultiple: fd.get("packMultiple") || 1,
            availability: fd.get("availability") || "disponivel",
          }],
        }),
      });
    }
    setBusy(false);
    if (res.ok) {
      setModal(null);
      setEditing(null);
      flash(editing ? "Produto atualizado." : "Produto criado.");
      await load();
    } else {
      const data = await res.json().catch(() => ({}));
      flash(data.error ?? "Não foi possível salvar.");
    }
  }

  async function toggleProduct(p: AdminProduct, field: "featured" | "active") {
    const apply = (value: boolean) =>
      setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, [field]: value } : x)));
    apply(!p[field]);
    const res = await fetch("/api/admin/products", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, [field]: !p[field] }),
    }).catch(() => null);
    if (!res?.ok) { apply(p[field]); flash("Não foi possível salvar."); }
  }

  async function deleteProduct(p: AdminProduct) {
    if (!confirm(`Excluir "${p.name}"?`)) return;
    const res = await fetch("/api/admin/products", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id }),
    });
    if (res.ok) { flash("Produto excluído."); await load(); }
    else flash("Não foi possível excluir.");
  }

  async function deleteCategory(c: AdminCategory) {
    if (!confirm(`Excluir a categoria "${c.name}"?`)) return;
    const res = await fetch("/api/admin/categories", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id }),
    });
    if (res.ok) { flash("Categoria excluída."); await load(); }
    else flash("Não foi possível excluir.");
  }

  const nav: Array<{ id: Tab; label: string; icon: typeof Package }> = [
    { id: "produtos", label: "Produtos", icon: Package },
    { id: "categorias", label: "Categorias", icon: Tags },
    { id: "pedidos", label: "Pedidos", icon: ClipboardList },
    { id: "config", label: "Configurações", icon: Settings },
  ];

  const titles: Record<Tab, { title: string; subtitle: string }> = {
    produtos: { title: "Produtos", subtitle: "O que aparece no catálogo para os revendedores." },
    categorias: { title: "Categorias", subtitle: "Organize as linhas de produtos." },
    pedidos: { title: "Pedidos", subtitle: "Solicitações recebidas dos compradores." },
    config: { title: "Configurações", subtitle: "Dados usados no catálogo, no pedido e no contato." },
  };

  return (
    <div className="min-h-screen bg-cream lg:flex">
      {/* Navegação */}
      <aside className="border-b border-forest/10 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-6 py-5 lg:py-7">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest text-mango">
            <Package className="h-5 w-5" />
          </span>
          <div>
            <p className="text-lg font-bold leading-none text-forest">SARDEMIX</p>
            <p className="mt-1 text-sm text-forest/55">Área da empresa</p>
          </div>
        </div>

        <nav className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:py-2" aria-label="Menu do painel">
          {nav.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex min-h-12 shrink-0 items-center gap-3 rounded-xl px-4 text-base font-semibold transition ${
                  active ? "bg-forest text-cream" : "text-forest/70 hover:bg-cream-dark hover:text-forest"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
                {item.id === "pedidos" && orders.length > 0 && (
                  <span className={`ml-auto rounded-full px-2 py-0.5 text-sm font-bold ${active ? "bg-mango text-forest-deep" : "bg-mango/25 text-forest"}`}>
                    {orders.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden mt-auto space-y-2 border-t border-forest/10 p-4 lg:block">
          <Link href="/catalogo" className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-base font-semibold text-forest/70 hover:bg-cream-dark hover:text-forest">
            <ExternalLink className="h-5 w-5" /> Ver catálogo
          </Link>
          <button onClick={logout} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-base font-semibold text-coral hover:bg-coral/10">
            <LogOut className="h-5 w-5" /> Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-forest sm:text-4xl">{titles[tab].title}</h1>
              <p className="mt-1 text-base text-forest/60">{titles[tab].subtitle}</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={load} aria-label="Atualizar" className="grid h-12 w-12 place-items-center rounded-xl border border-forest/15 bg-white text-forest hover:bg-cream-dark">
                <RefreshCw className="h-5 w-5" />
              </button>
              {tab === "produtos" && (
                <button onClick={() => { setEditing(null); setPhotoUrl(""); setModal("product"); }} className="inline-flex h-12 items-center gap-2 rounded-xl bg-coral px-5 text-base font-bold text-white hover:bg-[#d14e30]">
                  <Plus className="h-5 w-5" /> Novo produto
                </button>
              )}
              {tab === "categorias" && (
                <button onClick={() => setModal("category")} className="inline-flex h-12 items-center gap-2 rounded-xl bg-coral px-5 text-base font-bold text-white hover:bg-[#d14e30]">
                  <Plus className="h-5 w-5" /> Nova categoria
                </button>
              )}
              <button onClick={logout} className="inline-flex h-12 items-center gap-2 rounded-xl border border-forest/15 bg-white px-4 text-base font-semibold text-forest lg:hidden">
                <LogOut className="h-5 w-5" /> Sair
              </button>
            </div>
          </div>

          {loading ? (
            <p className="mt-10 text-base text-forest/50">Carregando…</p>
          ) : (
            <div className="mt-8">
              {tab === "produtos" && (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((p) => (
                    <article key={p.id} className="overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-sm">
                      <div className="relative aspect-[16/10] bg-cream-dark">
                        {p.imageUrl ? (
                          <Image src={p.imageUrl} alt={p.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover" />
                        ) : null}
                        <div className="absolute left-3 top-3 flex gap-2">
                          <span className={`rounded-lg px-3 py-1 text-sm font-bold ${p.active ? "bg-forest/90 text-cream" : "bg-cream/95 text-forest/60"}`}>
                            {p.active ? "Ativo" : "Inativo"}
                          </span>
                          {p.featured && <span className="rounded-lg bg-mango px-3 py-1 text-sm font-bold text-forest-deep">Destaque</span>}
                        </div>
                      </div>
                      <div className="p-5">
                        <h2 className="text-lg font-bold text-forest">{p.name}</h2>
                        <p className="mt-1 text-sm text-forest/60">
                          {categories.find((c) => c.id === p.categoryId)?.name ?? "Sem categoria"}
                          {" · "}{p.variants.length} {p.variants.length === 1 ? "sabor" : "sabores"}
                        </p>
                        <div className="mt-5 flex items-center gap-2">
                          <button
                            onClick={() => { setEditing(p); setPhotoUrl(p.imageUrl ?? ""); setModal("product"); }}
                            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-forest/20 text-sm font-bold text-forest hover:bg-cream-dark"
                          >
                            <Pencil className="h-4 w-4" /> Editar
                          </button>
                          <button
                            onClick={() => toggleProduct(p, "featured")}
                            title={p.featured ? "Remover destaque" : "Destacar"}
                            aria-label={p.featured ? "Remover destaque" : "Destacar"}
                            className={`grid h-11 w-11 place-items-center rounded-xl border ${p.featured ? "border-mango bg-mango/20 text-forest" : "border-forest/20 text-forest/60 hover:bg-cream-dark"}`}
                          >
                            <Star className={`h-4 w-4 ${p.featured ? "fill-current" : ""}`} />
                          </button>
                          <button
                            onClick={() => toggleProduct(p, "active")}
                            title={p.active ? "Desativar" : "Ativar"}
                            aria-label={p.active ? "Desativar" : "Ativar"}
                            className="grid h-11 w-11 place-items-center rounded-xl border border-forest/20 text-forest/60 hover:bg-cream-dark"
                          >
                            {p.active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => deleteProduct(p)}
                            aria-label={`Excluir ${p.name}`}
                            className="grid h-11 w-11 place-items-center rounded-xl border border-coral/25 text-coral hover:bg-coral/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                  {products.length === 0 && (
                    <div className="col-span-full rounded-2xl border border-dashed border-forest/20 bg-white p-12 text-center">
                      <p className="text-lg font-bold text-forest">Nenhum produto ainda</p>
                      <p className="mt-1 text-base text-forest/60">Comece criando o primeiro produto do catálogo.</p>
                    </div>
                  )}
                </div>
              )}

              {tab === "categorias" && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-4 rounded-2xl border border-forest/10 bg-white p-6">
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold text-forest">{c.name}</h2>
                        <p className="mt-1 text-sm text-forest/60">
                          {products.filter((p) => p.categoryId === c.id).length} produtos
                        </p>
                      </div>
                      <button onClick={() => deleteCategory(c)} aria-label={`Excluir ${c.name}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-coral/25 text-coral hover:bg-coral/10">
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                  {categories.length === 0 && <p className="text-base text-forest/60">Nenhuma categoria cadastrada.</p>}
                </div>
              )}

              {tab === "pedidos" && (
                <div className="space-y-4">
                  {orders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-forest/20 bg-white p-12 text-center">
                      <p className="text-lg font-bold text-forest">Nenhum pedido recebido</p>
                      <p className="mt-1 text-base text-forest/60">Os pedidos enviados pelos compradores aparecem aqui.</p>
                    </div>
                  )}
                  {orders.map((o) => (
                    <article key={o.id} className="rounded-2xl border border-forest/10 bg-white p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold text-forest">{o.buyerName}</h2>
                          <p className="mt-0.5 text-sm text-forest/60">
                            {[o.buyerCompany, o.buyerCity, o.buyerPhone].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        <span className="text-sm text-forest/50">{new Date(o.createdAt).toLocaleString("pt-BR")}</span>
                      </div>
                      <ul className="mt-4 space-y-1.5 border-t border-forest/10 pt-4 text-base text-forest/80">
                        {o.items.map((it, i) => (
                          <li key={i}>{it.productName} — {it.flavor} ({it.presentation}) · {it.qty} {it.unit}</li>
                        ))}
                      </ul>
                      {o.notes && <p className="mt-3 rounded-xl bg-cream-dark px-4 py-3 text-base text-forest/70">Obs.: {o.notes}</p>}
                    </article>
                  ))}
                </div>
              )}

              {tab === "config" && (
                <form onSubmit={saveSettings} className="max-w-2xl rounded-2xl border border-forest/10 bg-white p-7 sm:p-9">
                  <div className="space-y-5">
                    <Field label="WhatsApp oficial (DDD + número)">
                      <input value={settings.whatsapp_number ?? ""} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className={inputCls} placeholder="5518999990000" />
                    </Field>
                    <Field label="Entregas e regiões atendidas">
                      <textarea rows={3} value={settings.delivery_info ?? ""} onChange={(e) => setSettings({ ...settings, delivery_info: e.target.value })} className={areaCls} />
                    </Field>
                    <Field label="Condições comerciais">
                      <textarea rows={3} value={settings.commercial_info ?? ""} onChange={(e) => setSettings({ ...settings, commercial_info: e.target.value })} className={areaCls} />
                    </Field>
                    <Field label="Horário de atendimento">
                      <input value={settings.hours ?? ""} onChange={(e) => setSettings({ ...settings, hours: e.target.value })} className={inputCls} />
                    </Field>
                  </div>
                  <button disabled={busy} className="mt-7 h-12 rounded-xl bg-forest px-7 text-base font-bold text-cream hover:bg-forest-deep disabled:opacity-50">
                    {busy ? "Salvando…" : "Salvar configurações"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {modal === "product" && (
        <Modal title={editing ? "Editar produto" : "Novo produto"} onClose={() => { setModal(null); setEditing(null); }}>
          <form onSubmit={saveProduct} className="space-y-5">
            <Field label="Nome do produto *">
              <input name="name" required defaultValue={editing?.name ?? ""} className={inputCls} placeholder="Ex.: Sorvete em Pote Familiar" />
            </Field>
            <Field label="Categoria">
              <select name="categoryId" defaultValue={editing?.categoryId ?? ""} className={inputCls}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Descrição">
              <textarea name="description" rows={2} defaultValue={editing?.description ?? ""} className={areaCls} />
            </Field>
            <Field label="Foto do produto">
              <input type="hidden" name="imageUrl" value={photoUrl} />
              <PhotoUpload value={photoUrl} onChange={setPhotoUrl} />
            </Field>

            {!editing && (
              <div className="rounded-xl bg-cream-dark p-5">
                <h3 className="text-base font-bold text-forest">Primeiro sabor</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Sabor *"><input name="flavor" required className={inputCls} placeholder="Creme" /></Field>
                  <Field label="Apresentação *"><input name="presentation" required className={inputCls} placeholder="Pote 1,5 L" /></Field>
                  <Field label="Unidade"><input name="unit" defaultValue="un" className={inputCls} /></Field>
                  <Field label="Quantidade mínima"><input name="minQty" type="number" min={1} defaultValue={1} className={inputCls} /></Field>
                </div>
              </div>
            )}

            <label className="flex items-center gap-3 text-base font-semibold text-forest">
              <input type="checkbox" name="featured" defaultChecked={editing?.featured ?? false} className="h-5 w-5 accent-[#0c3b2e]" />
              Exibir em destaque na página inicial
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => { setModal(null); setEditing(null); }} className="h-12 rounded-xl border border-forest/20 px-6 text-base font-bold text-forest hover:bg-cream-dark">
                Cancelar
              </button>
              <button disabled={busy} className="h-12 rounded-xl bg-forest px-7 text-base font-bold text-cream hover:bg-forest-deep disabled:opacity-50">
                {busy ? "Salvando…" : editing ? "Salvar alterações" : "Criar produto"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "category" && (
        <Modal title="Nova categoria" onClose={() => setModal(null)}>
          <form onSubmit={createCategory} className="space-y-5">
            <Field label="Nome da categoria *">
              <input name="name" required className={inputCls} placeholder="Ex.: Picolés" />
            </Field>
            <Field label="Descrição (opcional)">
              <textarea name="description" rows={2} className={areaCls} />
            </Field>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModal(null)} className="h-12 rounded-xl border border-forest/20 px-6 text-base font-bold text-forest hover:bg-cream-dark">Cancelar</button>
              <button disabled={busy} className="h-12 rounded-xl bg-forest px-7 text-base font-bold text-cream hover:bg-forest-deep disabled:opacity-50">Criar categoria</button>
            </div>
          </form>
        </Modal>
      )}

      {toast && (
        <div role="status" className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl bg-forest px-5 py-4 text-base font-semibold text-cream shadow-xl">
          <Check className="h-5 w-5 text-mango" /> {toast}
        </div>
      )}
    </div>
  );
}
