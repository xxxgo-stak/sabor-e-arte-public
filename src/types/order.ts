export type OrderStatus =
  | "recebido"
  | "preparando"
  | "saiu_entrega"
  | "entregue"
  | "cancelado";

export interface OrderItemPublic {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface OrderPublic {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  items: OrderItemPublic[];
}

export interface OrderAdmin extends OrderPublic {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  neighborhoodOrZone: string | null;
  deliveryFee: number;
  subtotal: number;
  paymentMethod: string;
  changeFor: number | null;
  notes: string | null;
  whatsappSent: boolean;
  updatedAt: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  recebido: "Recebido",
  preparando: "Preparando",
  saiu_entrega: "Saiu para Entrega",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  recebido: "bg-yellow-100 text-yellow-800",
  preparando: "bg-blue-100 text-blue-800",
  saiu_entrega: "bg-orange-100 text-orange-800",
  entregue: "bg-green-100 text-green-800",
  cancelado: "bg-red-100 text-red-800",
};
