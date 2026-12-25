"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Trash2, MessageCircle, ShoppingBasket, AlertTriangle, CheckCircle2, ClipboardCopy } from "lucide-react";
import { useOrder } from "@/components/OrderProvider";
import { QtySelector } from "@/components/QtySelector";
import { buildWhatsAppMessage, buildWhatsAppUrl, validateBuyer, validateQty, variantKey, type BuyerData } from "@/lib/order";

export function OrderClient({ whatsapp, deliveryInfo, commercialInfo }: { whatsapp: string; deliveryInfo: string; commercialInfo: string }) {
  const { ready, items, removeItem, updateQty, clear } = useOrder();
  const [buyer, setBuyer] = useState<BuyerData>({ name: "", phone: "", company: "", city: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [copied, setCopied] = useState(false);

  const message = useMemo(() => buildWhatsAppMessage(items, buyer), [items, buyer]);
  const hasWhatsApp = whatsapp.replace(/\D/g, "").length >= 10;

  function setField(key: keyof BuyerData, value: string) {
    setBuyer((b) => ({ ...b, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function handleSend() {
    const errs = validateBuyer(buyer);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      document.getElementById(errs.name ? "name" : "phone")?.focus();
      return;
    }
    // Abre o WhatsApp ainda dentro do clique: esperar o servidor antes
    // atrasa a ação e faz o navegador bloquear a nova janela.
    if (hasWhatsApp) {
      window.open(buildWhatsAppUrl(whatsapp, message), "_blank", "noopener,noreferrer");
    }
    // Registro em segundo plano (sem cobrança/confirmação automática).
    setSaveState("saving");
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ buyer, items }),
      keepalive: true,
    })
      .then((res) => setSaveState(res.ok ? "saved" : "error"))
      .catch(() => setSaveState("error"));
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard indisponível */ }
  }

  if (!ready) {
    return <p className="mt-10 text-sm text-forest/60" role="status">Carregando seu pedido…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 grid place-items-center rounded-xl border border-dashed border-forest/25 bg-white/60 px-6 py-20 text-center">
        <ShoppingBasket className="h-12 w-12 text-forest/25" />
        <h2 className="mt-4 text-2xl font-bold text-forest">Seu pedido está vazio</h2>
        <p className="mt-2 max-w-sm text-sm text-forest/60">
          Explore o catálogo, escolha sabores e apresentações e adicione os itens para montar seu pedido comercial.
        </p>
        <Link href="/catalogo" className="mt-6 rounded-lg bg-coral px-6 py-3 font-bold text-white hover:bg-[#d14e30]">
          Ir para o catálogo
        </Link>
      </div>
    );
  }

  const invalidItems = items.filter((i) => validateQty(i.qty, i.minQty, i.packMultiple));

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-forest">Itens do pedido ({items.length})</h2>
          <button onClick={clear} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-coral hover:underline">
            <Trash2 className="h-4 w-4" /> Limpar tudo
          </button>
        </div>

        <ul className="mt-4 space-y-3">
          {items.map((it) => {
            const key = variantKey(it.productId, it.variantId);
            const err = validateQty(it.qty, it.minQty, it.packMultiple);
            return (
              <li key={key} className="rounded-xl border border-forest/10 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-forest">{it.productName}</p>
                    <p className="mt-0.5 text-sm text-forest/60">Sabor: {it.flavor} · {it.presentation}</p>
                    <p className="text-sm text-forest/60">
                      {it.priceMode === "fixo" && it.priceCents != null
                        ? (it.priceCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) + " cada"
                        : "Preço sob consulta"}
                    </p>
                  </div>
                  <button onClick={() => removeItem(key)} className="grid h-11 w-11 place-items-center rounded-lg border border-forest/15 text-coral" aria-label={`Remover ${it.productName} ${it.flavor}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3">
                  <QtySelector qty={it.qty} minQty={it.minQty} packMultiple={it.packMultiple} unit={it.unit} onChange={(q) => updateQty(key, q)} />
                  {err && <p className="mt-1 text-xs font-semibold text-coral">{err}</p>}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 rounded-xl border border-forest/10 bg-white p-5 text-sm text-forest/70">
          <p><strong className="text-forest">Entrega:</strong> {deliveryInfo}</p>
          <p className="mt-1"><strong className="text-forest">Condições:</strong> {commercialInfo}</p>
        </div>
      </div>

      <aside className="h-fit rounded-xl border border-forest/10 bg-white p-6 lg:sticky lg:top-24">
        <h2 className="text-xl font-bold text-forest">Seus dados comerciais</h2>
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          noValidate
        >
          <div>
            <label htmlFor="name" className="text-sm font-semibold text-forest">Nome / Responsável *</label>
            <input id="name" value={buyer.name} onChange={(e) => setField("name", e.target.value)} className="mt-1 w-full rounded-xl border border-forest/20 px-3.5 py-2.5 text-sm outline-none focus:border-forest" placeholder="Ex.: Maria Silva" aria-invalid={!!errors.name} />
            {errors.name && <p className="mt-1 text-xs font-semibold text-coral" role="alert">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="text-sm font-semibold text-forest">WhatsApp com DDD *</label>
            <input id="phone" type="tel" inputMode="numeric" value={buyer.phone} onChange={(e) => setField("phone", e.target.value)} className="mt-1 w-full rounded-xl border border-forest/20 px-3.5 py-2.5 text-sm outline-none focus:border-forest" placeholder="Ex.: (18) 99999-0000" aria-invalid={!!errors.phone} />
            {errors.phone && <p className="mt-1 text-xs font-semibold text-coral" role="alert">{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor="company" className="text-sm font-semibold text-forest">Empresa / Estabelecimento</label>
            <input id="company" value={buyer.company} onChange={(e) => setField("company", e.target.value)} className="mt-1 w-full rounded-xl border border-forest/20 px-3.5 py-2.5 text-sm outline-none focus:border-forest" placeholder="Ex.: Mercado Central" />
          </div>
          <div>
            <label htmlFor="city" className="text-sm font-semibold text-forest">Cidade</label>
            <input id="city" value={buyer.city} onChange={(e) => setField("city", e.target.value)} className="mt-1 w-full rounded-xl border border-forest/20 px-3.5 py-2.5 text-sm outline-none focus:border-forest" placeholder="Ex.: Junqueirópolis/SP" />
          </div>
          <div>
            <label htmlFor="notes" className="text-sm font-semibold text-forest">Observações</label>
            <textarea id="notes" rows={3} value={buyer.notes} onChange={(e) => setField("notes", e.target.value)} className="mt-1 w-full rounded-xl border border-forest/20 px-3.5 py-2.5 text-sm outline-none focus:border-forest" placeholder="Ex.: entregar no período da manhã, retirar no balcão…" />
          </div>

          {invalidItems.length > 0 && (
            <p className="flex items-start gap-2 rounded-xl bg-mango/15 p-3 text-xs font-semibold text-forest">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              Ajuste as quantidades destacadas (mínimo/múltiplo de embalagem) antes de enviar.
            </p>
          )}

          {!hasWhatsApp && (
            <p className="flex items-start gap-2 rounded-xl bg-mango/15 p-3 text-xs font-semibold text-forest">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              O WhatsApp oficial ainda não foi configurado pela empresa. Você pode copiar o resumo
              do pedido e enviar pelo canal oficial da Sardemix.
            </p>
          )}

          <button type="submit" disabled={invalidItems.length > 0 || saveState === "saving"} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1fa855] px-6 py-3.5 font-bold text-white transition hover:bg-[#178a45] disabled:cursor-not-allowed disabled:opacity-50">
            <MessageCircle className="h-5 w-5" />
            {saveState === "saving" ? "Enviando…" : hasWhatsApp ? "Enviar pedido pelo WhatsApp" : "Registrar pedido"}
          </button>
          <button type="button" onClick={copyMessage} className="flex w-full items-center justify-center gap-2 rounded-lg border border-forest/20 px-6 py-3 text-sm font-bold text-forest hover:bg-forest/5">
            <ClipboardCopy className="h-4 w-4" /> {copied ? "Resumo copiado!" : "Copiar resumo do pedido"}
          </button>
          {saveState === "error" && (
            <p className="text-xs font-semibold text-coral" role="alert">
              Não foi possível registrar o pedido no sistema. Envie o resumo pelo WhatsApp ou tente novamente.
            </p>
          )}
          {saveState === "saved" && (
            <p className="flex items-center gap-2 text-xs font-semibold text-forest" role="status">
              <CheckCircle2 className="h-4 w-4" /> Pedido registrado. A equipe confirmará disponibilidade e condições.
            </p>
          )}
        </form>

        <details className="mt-5">
          <summary className="cursor-pointer text-sm font-bold text-forest">Pré-visualizar mensagem do WhatsApp</summary>
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-cream p-4 text-xs leading-relaxed text-forest">{message}</pre>
        </details>
      </aside>
    </div>
  );
}
