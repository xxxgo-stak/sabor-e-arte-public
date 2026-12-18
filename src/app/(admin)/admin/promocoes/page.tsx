"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Pencil, Tag } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Promotion {
  id: string;
  title: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  active: boolean;
  startDate: string | null;
  endDate: string | null;
}

export default function AdminPromocoesPage() {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    active: true,
  });

  useEffect(() => {
    fetchPromos();
  }, []);

  async function fetchPromos() {
    try {
      const res = await fetch("/api/promotions");
      const data = await res.json();
      setPromos(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    try {
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          discountValue: parseFloat(form.discountValue) || 0,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setForm({
          title: "",
          description: "",
          discountType: "percentage",
          discountValue: "",
          active: true,
        });
        fetchPromos();
      }
    } catch {
      alert("Erro ao criar promocao");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta promocao?")) return;
    try {
      await fetch(`/api/promotions/${id}`, { method: "DELETE" });
      fetchPromos();
    } catch {
      alert("Erro ao excluir");
    }
  }

  function getDiscountLabel(type: string, value: number): string {
    switch (type) {
      case "percentage":
        return `${value}% de desconto`;
      case "fixed":
        return `${formatCurrency(value)} de desconto`;
      case "combo_price":
        return `Combo por ${formatCurrency(value)}`;
      default:
        return String(value);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Promocoes</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Nova Promocao
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Nova Promocao
          </h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Titulo
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                placeholder="Ex: Combo Pizza + Refri"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Descricao
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                rows={2}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Tipo de Desconto
                </label>
                <select
                  value={form.discountType}
                  onChange={(e) =>
                    setForm({ ...form, discountType: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                >
                  <option value="percentage">Percentual (%)</option>
                  <option value="fixed">Valor Fixo (R$)</option>
                  <option value="combo_price">Preco Combo (R$)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Valor
                </label>
                <input
                  type="number"
                  value={form.discountValue}
                  onChange={(e) =>
                    setForm({ ...form, discountValue: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCreate}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Criar Promocao
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-lg border p-4">
              <div className="h-4 w-1/3 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      ) : promos.length === 0 ? (
        <div className="py-12 text-center">
          <Tag className="mx-auto mb-3 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">Nenhuma promocao cadastrada</p>
        </div>
      ) : (
        <div className="space-y-3">
          {promos.map((promo) => (
            <div
              key={promo.id}
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-gray-900">{promo.title}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      promo.active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {promo.active ? "Ativa" : "Inativa"}
                  </span>
                </div>
                {promo.description && (
                  <p className="mt-1 text-sm text-gray-500">
                    {promo.description}
                  </p>
                )}
                <p className="mt-1 text-sm font-medium text-brand-600">
                  {getDiscountLabel(promo.discountType, promo.discountValue)}
                </p>
              </div>
              <button
                onClick={() => handleDelete(promo.id)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
