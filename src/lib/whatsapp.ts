import { formatCurrency } from "./utils";

interface WhatsAppOrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface WhatsAppOrderData {
  restaurantName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: WhatsAppOrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  promoCode?: string | null;
  total: number;
  paymentMethod: string;
  changeFor?: number | null;
  notes?: string | null;
}

const PAYMENT_LABELS: Record<string, string> = {
  dinheiro: "Dinheiro",
  cartao: "Cartao",
  pix: "PIX",
};

export function buildWhatsAppMessage(data: WhatsAppOrderData): string {
  const itemLines = data.items
    .map(
      (item) =>
        `- ${item.quantity}x ${item.name} - ${formatCurrency(item.price * item.quantity)}`
    )
    .join("\n");

  const paymentLabel = PAYMENT_LABELS[data.paymentMethod] ?? data.paymentMethod;

  let message = `*Novo Pedido - ${data.restaurantName}*\n\n`;
  message += `*Cliente:* ${data.customerName}\n`;
  message += `*Telefone:* ${data.customerPhone}\n`;
  message += `*Endereco:* ${data.customerAddress}\n\n`;
  message += `*Itens:*\n${itemLines}\n\n`;
  message += `*Subtotal:* ${formatCurrency(data.subtotal)}\n`;
  message += `*Taxa de Entrega:* ${formatCurrency(data.deliveryFee)}\n`;
  if (data.discount && data.discount > 0) {
    message += `*Desconto${data.promoCode ? ` (${data.promoCode})` : ""}:* -${formatCurrency(data.discount)}\n`;
  }
  message += `*Total:* ${formatCurrency(data.total)}\n\n`;
  message += `*Pagamento:* ${paymentLabel}`;

  if (data.paymentMethod === "dinheiro" && data.changeFor) {
    message += `\n*Troco para:* ${formatCurrency(data.changeFor)}`;
  }

  if (data.notes) {
    message += `\n\n*Observacoes:* ${data.notes}`;
  }

  return message;
}

export function buildWhatsAppUrl(
  phoneNumber: string,
  message: string
): string {
  const cleanPhone = phoneNumber.replace(/\D/g, "");
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}
