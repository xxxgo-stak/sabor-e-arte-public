"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { MenuItemForm } from "@/components/admin/MenuItemForm";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import type { MenuItemAdmin } from "@/types/menu";

export default function EditarItemPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [item, setItem] = useState<MenuItemAdmin | null>(null);
  const [loadingItem, setLoadingItem] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchItem() {
      try {
        const res = await fetch(`/api/menu-items/${id}`);
        if (res.ok) {
          setItem(await res.json());
        } else {
          toast("Item nao encontrado.", "error");
          router.push("/admin/cardapio");
        }
      } catch {
        toast("Erro ao carregar item.", "error");
      } finally {
        setLoadingItem(false);
      }
    }
    fetchItem();
  }, [id, router, toast]);

  async function handleSubmit(data: {
    name: string;
    description: string;
    price: string;
    categoryId: string;
    imageUrl: string | null;
    available: boolean;
    featured: boolean;
  }) {
    setSaving(true);
    try {
      const res = await fetch(`/api/menu-items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          price: parseFloat(data.price),
        }),
      });

      if (res.ok) {
        toast("Item atualizado com sucesso!", "success");
        router.push("/admin/cardapio");
      } else {
        const err = await res.json().catch(() => null);
        toast(err?.message ?? "Erro ao atualizar item.", "error");
      }
    } catch {
      toast("Erro ao atualizar item.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loadingItem) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!item) return null;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Editar Item</h1>
      <MenuItemForm
        initialData={item}
        onSubmit={handleSubmit}
        loading={saving}
      />
    </div>
  );
}
