"use client";

import { Banknote, CreditCard, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaymentMethodSelectProps {
  value: string;
  onChange: (method: string) => void;
  changeFor: string;
  onChangeForChange: (value: string) => void;
}

const METHODS = [
  { id: "pix", label: "PIX", icon: QrCode },
  { id: "cartao", label: "Cartao", icon: CreditCard },
  { id: "dinheiro", label: "Dinheiro", icon: Banknote },
];

export function PaymentMethodSelect({
  value,
  onChange,
  changeFor,
  onChangeForChange,
}: PaymentMethodSelectProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900">Forma de Pagamento</h2>

      <div className="grid grid-cols-3 gap-3">
        {METHODS.map((method) => {
          const Icon = method.icon;
          const selected = value === method.id;
          return (
            <button
              key={method.id}
              onClick={() => onChange(method.id)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-lg border-2 px-3 py-4 text-sm font-medium transition-colors",
                selected
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              )}
            >
              <Icon className="h-6 w-6" />
              {method.label}
            </button>
          );
        })}
      </div>

      {value === "dinheiro" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Troco para quanto?
          </label>
          <input
            type="number"
            value={changeFor}
            onChange={(e) => onChangeForChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="Ex: 100"
            min="0"
            step="0.01"
          />
        </div>
      )}
    </div>
  );
}
