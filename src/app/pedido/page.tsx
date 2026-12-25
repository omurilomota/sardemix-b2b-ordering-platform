import { getWhatsAppNumber, getSettingsMap } from "@/lib/db-helpers";
import { OrderClient } from "./OrderClient";
import { DemoBanner } from "@/components/DemoBanner";

export const dynamic = "force-dynamic";

export default async function PedidoPage() {
  const [whatsapp, config] = await Promise.all([getWhatsAppNumber(), getSettingsMap()]);
  const deliveryInfo = config.delivery_info ?? "Regiões atendidas e condições de entrega a confirmar com a Sardemix.";
  const commercialInfo = config.commercial_info ?? "Condições comerciais e preços sob consulta.";
  return (
    <div>
      <DemoBanner />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <h1 className="text-3xl font-bold text-forest sm:text-4xl">Meu pedido</h1>
        <p className="mt-2 max-w-2xl text-forest/65">
          Revise os itens, informe seus dados comerciais e envie o resumo pelo WhatsApp.
          A confirmação de disponibilidade e condições é feita pela equipe Sardemix.
        </p>
        <OrderClient whatsapp={whatsapp} deliveryInfo={deliveryInfo} commercialInfo={commercialInfo} />
      </div>
    </div>
  );
}
