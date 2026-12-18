"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/utils";

interface MenuItemCardProps {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  averageRating: number | null;
  reviewCount: number;
}

export function MenuItemCard({
  id,
  name,
  description,
  price,
  imageUrl,
  available,
  averageRating,
  reviewCount,
}: MenuItemCardProps) {
  const { addItem } = useCart();

  function handleAdd() {
    addItem({
      menuItemId: id,
      name,
      price,
      imageUrl,
    });
  }

  return (
    <div className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md">
      <Link href={`/item/${id}`} className="block">
        <div className="relative aspect-[4/3] bg-gray-100">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              <span className="text-4xl">🍽️</span>
            </div>
          )}
          {!available && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded-full bg-red-600 px-3 py-1 text-sm font-medium text-white">
                Indisponivel
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-3">
        <Link href={`/item/${id}`}>
          <h3 className="font-semibold text-gray-900 group-hover:text-brand-600">
            {name}
          </h3>
        </Link>

        {description && (
          <p className="mt-1 line-clamp-2 text-xs text-gray-500">
            {description}
          </p>
        )}

        {averageRating !== null && reviewCount > 0 && (
          <div className="mt-1.5 flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium text-gray-700">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-xs text-gray-400">({reviewCount})</span>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-brand-600">
            {formatCurrency(price)}
          </span>

          {available && (
            <button
              onClick={handleAdd}
              className="rounded-lg bg-brand-600 p-2 text-white transition-colors hover:bg-brand-700"
              aria-label={`Adicionar ${name} ao carrinho`}
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
