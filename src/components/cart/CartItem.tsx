"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/utils";

interface CartItemProps {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
}

export function CartItem({
  menuItemId,
  name,
  price,
  quantity,
}: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
      <div className="flex-1 min-w-0">
        <h4 className="truncate text-sm font-medium text-gray-900">{name}</h4>
        <p className="text-sm text-gray-500">{formatCurrency(price)}</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => updateQuantity(menuItemId, quantity - 1)}
          className="rounded-md border border-gray-300 p-1 text-gray-600 hover:bg-gray-100"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <span className="w-6 text-center text-sm font-medium">{quantity}</span>

        <button
          onClick={() => updateQuantity(menuItemId, quantity + 1)}
          className="rounded-md border border-gray-300 p-1 text-gray-600 hover:bg-gray-100"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={() => removeItem(menuItemId)}
          className="ml-1 rounded-md p-1 text-red-500 hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="w-20 text-right text-sm font-semibold text-gray-900">
        {formatCurrency(price * quantity)}
      </div>
    </div>
  );
}
