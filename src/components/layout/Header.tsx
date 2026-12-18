"use client";

import Link from "next/link";
import { ShoppingBag, Search } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { cn } from "@/lib/utils";
import type { BusinessHours } from "@/lib/business-hours";

const DAY_KEYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];

interface HeaderProps {
  restaurantName: string;
  isOpen: boolean;
  businessHours?: BusinessHours;
  onSearchClick?: () => void;
  onCartClick?: () => void;
}

export function Header({
  restaurantName,
  isOpen,
  businessHours,
  onSearchClick,
  onCartClick,
}: HeaderProps) {
  const { itemCount } = useCart();

  const todaySchedule = businessHours
    ? businessHours[DAY_KEYS[new Date().getDay()]]
    : undefined;

  const hoursLabel =
    todaySchedule && !todaySchedule.closed
      ? `${todaySchedule.open} às ${todaySchedule.close}`
      : null;

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
      <div className="container-app flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-gray-900">
            {restaurantName}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium",
              isOpen
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            )}
          >
            {isOpen ? `Aberto${hoursLabel ? ` · ${hoursLabel}` : ""}` : "Fechado"}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {onSearchClick && (
            <button
              onClick={onSearchClick}
              className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100"
              aria-label="Buscar"
            >
              <Search className="h-5 w-5" />
            </button>
          )}

          <button
            onClick={onCartClick}
            className="relative rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100"
            aria-label="Carrinho"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
