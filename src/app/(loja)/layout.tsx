"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import type { BusinessHours } from "@/lib/business-hours";
import { DAY_KEYS } from "@/lib/business-hours";

interface SettingsData {
  restaurantName: string;
  address: string | null;
  businessHours: BusinessHours;
  paused: boolean;
}

function computeIsOpen(hours: BusinessHours, paused: boolean): boolean {
  if (paused) return false;
  if (Object.keys(hours).length === 0) return true;

  const now = new Date();
  const dayKey = DAY_KEYS[now.getDay()];
  const schedule = hours[dayKey];

  if (!schedule || schedule.closed) return false;

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const current = `${hh}:${mm}`;

  return current >= schedule.open && current <= schedule.close;
}

export default function LojaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cartOpen, setCartOpen] = useState(false);
  const [settings, setSettings] = useState<SettingsData>({
    restaurantName: "Restaurante",
    address: null,
    businessHours: {},
    paused: false,
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        setSettings({
          restaurantName: data.restaurantName,
          address: data.address,
          businessHours: data.businessHours ?? {},
          paused: data.paused ?? false,
        });
      })
      .catch(() => {});
  }, []);

  const isOpen = computeIsOpen(settings.businessHours, settings.paused);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        restaurantName={settings.restaurantName}
        isOpen={isOpen}
        businessHours={settings.businessHours}
        onCartClick={() => setCartOpen(true)}
      />

      <main className="flex-1">{children}</main>

      <Footer
        restaurantName={settings.restaurantName}
        address={settings.address}
        businessHours={settings.businessHours}
      />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
