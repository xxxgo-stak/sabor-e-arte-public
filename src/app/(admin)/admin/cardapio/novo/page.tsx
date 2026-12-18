"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MenuItemForm } from "@/components/admin/MenuItemForm";
import { useToast } from "@/components/ui/Toast";

export default function NovoItemPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleSubmit(data: {
    name: string;
    description: string;
    price: string;
    categoryId: string;
    imageUrl: string | null;
    available: boolean;
    featured: boolean;
  }) {
    setLoading(true);
    try {
      const res = await fetch("/api/menu-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          price: parseFloat(data.price),
        }),
      });

      if (res.ok) {
        toast("Item criado com sucesso!", "success");
        router.push("/admin/cardapio");
      } else {
        const err = await res.json().catch(() => null);
        toast(err?.error ?? "Erro ao criar item.", "error");
      }
    } catch {
      toast("Erro ao criar item.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Novo Item</h1>
      <MenuItemForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}
