import { MapPin, FileText, Clock, MessageCircle, Truck, Handshake } from "lucide-react";
import { getWhatsAppNumber, getSettingsMap } from "@/lib/db-helpers";
import { COMPANY } from "@/lib/catalog-data";
import { DemoBanner } from "@/components/DemoBanner";
import { buildWhatsAppUrl } from "@/lib/order";

export const dynamic = "force-dynamic";

export default async function ContatoPage() {
  const [whatsapp, config] = await Promise.all([getWhatsAppNumber(), getSettingsMap()]);
  const deliveryInfo = config.delivery_info ?? "Regiões atendidas e condições de entrega a confirmar com a Sardemix.";
  const commercialInfo = config.commercial_info ?? "Condições comerciais e preços sob consulta.";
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
        <p className="mt-2 max-w-2xl text-forest/65">
          Fale com a equipe comercial da Sardemix para dúvidas sobre produtos, disponibilidade,
          condições de fornecimento e regiões atendidas.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-xl border border-forest/10 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><MapPin className="h-5 w-5 text-coral" /> Endereço</h2>
              <p className="mt-2 text-forest/70">{COMPANY.address}</p>
              <p className="mt-1 text-sm text-forest/60">{COMPANY.legalName}</p>
              <p className="mt-1 text-sm text-forest/60">CNPJ {COMPANY.cnpj}</p>
            </div>
            <div className="rounded-xl border border-forest/10 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><Clock className="h-5 w-5 text-coral" /> Horário de atendimento</h2>
              <p className="mt-2 text-forest/70">{hours}</p>
            </div>
            <div className="rounded-xl border border-forest/10 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-forest"><Truck className="h-5 w-5 text-coral" /> Entregas e fornecimento</h2>
              <p className="mt-2 text-forest/70">{deliveryInfo}</p>
              <p className="mt-2 flex items-start gap-2 text-forest/70"><Handshake className="mt-0.5 h-4 w-4 shrink-0" /> {commercialInfo}</p>
            </div>
          </div>

          <div className="rounded-xl bg-forest p-8 text-cream">
            <h2 className="text-2xl font-bold">Atendimento pelo WhatsApp</h2>
            <p className="mt-3 leading-relaxed text-cream/75">
              O canal mais rápido para solicitar atendimento comercial, tirar dúvidas sobre o
              catálogo e acompanhar seu pedido.
            </p>
            {waUrl ? (
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1fa855] px-6 py-3.5 font-bold text-white hover:bg-[#178a45]">
                <MessageCircle className="h-5 w-5" /> Chamar no WhatsApp
              </a>
            ) : (
              <div className="mt-6 rounded-lg bg-mango/15 p-4 text-sm text-cream">
                <p className="flex items-start gap-2">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-mango" />
                  O número oficial de WhatsApp ainda será configurado pela Sardemix. Enquanto isso,
                  monte seu pedido no catálogo e copie o resumo para enviar pelo canal oficial da empresa.
                </p>
              </div>
            )}
            <ul className="mt-8 space-y-3 text-sm text-cream/80">
              <li>• Consultas sobre sabores, apresentações e disponibilidade</li>
              <li>• Condições comerciais para revenda</li>
              <li>• Regiões atendidas e logística de entrega</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
