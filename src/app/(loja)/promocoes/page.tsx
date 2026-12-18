"use client";

import { useState, useEffect } from "react";
import { Tag } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Promotion {
  id: string;
  title: string;
  description: string | null;
  discountType: string;
  discountValue: number;
}

export default function PromocoesPage() {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/promotions")
      .then((r) => r.json())
      .then(setPromos)
      .finally(() => setLoading(false));
  }, []);

  function getDiscountLabel(type: string, value: number): string {
    switch (type) {
      case "percentage":
        return `${value}% OFF`;
      case "fixed":
        return `${formatCurrency(value)} OFF`;
      case "combo_price":
        return `Por apenas ${formatCurrency(value)}`;
      default:
        return "";
    }
  }

  if (loading) {
    return (
      <div className="container-app py-8">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border p-6">
              <div className="h-6 w-1/3 rounded bg-gray-200" />
              <div className="mt-2 h-4 w-1/2 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Promocoes</h1>

      {promos.length === 0 ? (
        <div className="py-12 text-center">
          <Tag className="mx-auto mb-3 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">Nenhuma promocao no momento</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promos.map((promo) => (
            <div
              key={promo.id}
              className="rounded-xl border-2 border-brand-200 bg-gradient-to-br from-brand-50 to-white p-6"
            >
              <div className="mb-2 inline-block rounded-full bg-brand-600 px-3 py-1 text-sm font-bold text-white">
                {getDiscountLabel(promo.discountType, promo.discountValue)}
              </div>
              <h3 className="text-lg font-bold text-gray-900">{promo.title}</h3>
              {promo.description && (
                <p className="mt-1 text-sm text-gray-600">
                  {promo.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
