import { MapPin, Clock, MessageCircle, Truck } from "lucide-react";
import { getWhatsAppNumber, getSettingsMap } from "@/lib/db-helpers";
import { COMPANY } from "@/lib/catalog-data";
import { DemoBanner } from "@/components/DemoBanner";
import { buildWhatsAppUrl } from "@/lib/order";

export const dynamic = "force-dynamic";

export default async function ContatoPage() {
  const [whatsapp, config] = await Promise.all([getWhatsAppNumber(), getSettingsMap()]);
  const deliveryInfo = config.delivery_info ?? "Regiões atendidas e condições de entrega a confirmar com a Sardemix.";
  const hours = config.hours ?? "Seg a Sex, horário comercial";
  const hasWhatsApp = whatsapp.replace(/\D/g, "").length >= 10;
  const waUrl = hasWhatsApp
    ? buildWhatsAppUrl(whatsapp, "Olá, Sardemix! Gostaria de falar com o atendimento comercial.")
    : null;

  return (
    <div>
      <DemoBanner />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <h1 className="text-3xl font-bold text-forest sm:text-4xl">Contato</h1>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-xl border border-forest/10 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><MapPin className="h-5 w-5 text-coral" /> Endereço</h2>
              <p className="mt-2 text-forest/70">{COMPANY.address}</p>
              <p className="mt-1 text-sm text-forest/60">CNPJ {COMPANY.cnpj}</p>
            </div>
            <div className="rounded-xl border border-forest/10 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><Clock className="h-5 w-5 text-coral" /> Horário</h2>
              <p className="mt-2 text-forest/70">{hours}</p>
            </div>
            <div className="rounded-xl border border-forest/10 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><Truck className="h-5 w-5 text-coral" /> Entregas</h2>
              <p className="mt-2 text-forest/70">{deliveryInfo}</p>
            </div>
          </div>

          <div className="rounded-xl bg-forest p-8 text-cream">
            <h2 className="text-2xl font-bold">Atendimento comercial</h2>
            <p className="mt-2 text-sm text-cream/75">Dúvidas sobre produtos, preços e condições de fornecimento.</p>
            {waUrl ? (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1fa855] px-6 py-3.5 font-bold text-white hover:bg-[#178a45]">
                <MessageCircle className="h-5 w-5" /> Chamar no WhatsApp
              </a>
            ) : (
              <p className="mt-6 rounded-lg bg-mango/15 p-4 text-sm text-cream">
                O WhatsApp oficial ainda será configurado pela Sardemix.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
