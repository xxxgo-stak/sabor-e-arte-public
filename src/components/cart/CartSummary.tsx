import { formatCurrency } from "@/lib/utils";

interface CartSummaryProps {
  subtotal: number;
  deliveryFee?: number;
  discount?: number;
}

export function CartSummary({ subtotal, deliveryFee, discount }: CartSummaryProps) {
  const total = Math.max(0, subtotal + (deliveryFee ?? 0) - (discount ?? 0));

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-gray-600">
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>

      {deliveryFee !== undefined && (
        <div className="flex justify-between text-sm text-gray-600">
          <span>Taxa de Entrega</span>
          <span>
            {deliveryFee === 0 ? "Gratis" : formatCurrency(deliveryFee)}
          </span>
        </div>
      )}

      {discount !== undefined && discount > 0 && (
        <div className="flex justify-between text-sm text-green-600">
          <span>Desconto</span>
          <span>-{formatCurrency(discount)}</span>
        </div>
      )}

      <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
        <span>Total</span>
        <span>{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
