"use client";

import { useState, useEffect, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { ImageUpload } from "@/components/shared/ImageUpload";
import type { CategoryPublic, MenuItemAdmin } from "@/types/menu";

interface MenuItemFormData {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageUrl: string | null;
  available: boolean;
  featured: boolean;
}

interface MenuItemFormProps {
  initialData?: MenuItemAdmin;
  onSubmit: (data: MenuItemFormData) => Promise<void>;
  loading: boolean;
}

export function MenuItemForm({
  initialData,
  onSubmit,
  loading,
}: MenuItemFormProps) {
  const [categories, setCategories] = useState<CategoryPublic[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [form, setForm] = useState<MenuItemFormData>({
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    price: initialData?.price?.toString() ?? "",
    categoryId: initialData?.categoryId ?? "",
    imageUrl: initialData?.imageUrl ?? null,
    available: initialData?.available ?? true,
    featured: initialData?.featured ?? false,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof MenuItemFormData, string>>>({});

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch {
        // silently fail
      } finally {
        setLoadingCategories(false);
      }
    }
    fetchCategories();
  }, []);

  function validate(): boolean {
    const newErrors: typeof errors = {};

    if (!form.name.trim()) newErrors.name = "Nome e obrigatorio.";
    if (!form.price.trim()) {
      newErrors.price = "Preco e obrigatorio.";
    } else if (isNaN(Number(form.price)) || Number(form.price) <= 0) {
      newErrors.price = "Preco deve ser um numero positivo.";
    }
    if (!form.categoryId) newErrors.categoryId = "Categoria e obrigatoria.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(form);
  }

  function updateField<K extends keyof MenuItemFormData>(
    key: K,
    value: MenuItemFormData[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  const categoryOptions = categories.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              id="name"
              label="Nome"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              error={errors.name}
              placeholder="Ex: X-Burger Especial"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Descricao
            </label>
            <textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              placeholder="Descricao do item..."
            />
          </div>

          <Input
            id="price"
            label="Preco (R$)"
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
            error={errors.price}
            placeholder="0,00"
          />

          <Select
            id="categoryId"
            label="Categoria"
            value={form.categoryId}
            onChange={(e) => updateField("categoryId", e.target.value)}
            options={categoryOptions}
            placeholder="Selecione uma categoria"
            error={errors.categoryId}
            disabled={loadingCategories}
          />
        </div>
      </Card>

      <Card title="Imagem">
        <ImageUpload
          value={form.imageUrl}
          onChange={(url) => updateField("imageUrl", url)}
        />
      </Card>

      <Card>
        <div className="flex flex-col gap-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => updateField("available", e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
            />
            <span className="text-sm text-gray-700">
              Disponivel para venda
            </span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => updateField("featured", e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
            />
            <span className="text-sm text-gray-700">Item em destaque</span>
          </label>
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => history.back()}>
          Cancelar
        </Button>
        <Button type="submit" loading={loading}>
          {initialData ? "Salvar Alteracoes" : "Criar Item"}
        </Button>
      </div>
    </form>
  );
}
