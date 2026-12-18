"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Loader2, ToggleLeft, ToggleRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PromoCode {
  id: string;
  code: string;
  discountType: "percentage" | "fixed" | "free_delivery";
  discountValue: number;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
}

const DISCOUNT_TYPE_LABELS: Record<string, string> = {
  percentage: "Percentual (%)",
  fixed: "Valor fixo (R$)",
  free_delivery: "Frete gratis",
};

export default function CuponsPage() {
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    code: "",
    discountType: "percentage" as PromoCode["discountType"],
    discountValue: "",
    minOrder: "",
    maxUses: "",
    expiresAt: "",
  });

  useEffect(() => {
    fetch("/api/promo-codes")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setCodes(data);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd() {
    if (!form.code || !form.discountValue) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/promo-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.toUpperCase(),
          discountType: form.discountType,
          discountValue: parseFloat(form.discountValue),
          minOrder: form.minOrder ? parseFloat(form.minOrder) : 0,
          maxUses: form.maxUses ? parseInt(form.maxUses) : null,
          expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
          active: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCodes((prev) => [data, ...prev]);
        setForm({ code: "", discountType: "percentage", discountValue: "", minOrder: "", maxUses: "", expiresAt: "" });
        setMessage("Cupom criado com sucesso!");
      } else {
        setMessage(data.error || "Erro ao criar cupom");
      }
    } catch {
      setMessage("Erro ao criar cupom");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(code: PromoCode) {
    try {
      const res = await fetch(`/api/promo-codes/${code.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !code.active }),
      });
      if (res.ok) {
        setCodes((prev) =>
          prev.map((c) => (c.id === code.id ? { ...c, active: !c.active } : c))
        );
      }
    } catch {
      alert("Erro ao atualizar cupom");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remover este cupom?")) return;
    try {
      await fetch(`/api/promo-codes/${id}`, { method: "DELETE" });
      setCodes((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert("Erro ao remover cupom");
    }
  }

  function formatDiscount(code: PromoCode) {
    if (code.discountType === "percentage") return `${code.discountValue}%`;
    if (code.discountType === "fixed") return formatCurrency(code.discountValue);
    return "Frete gratis";
  }

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Cupons de Desconto</h1>

      {/* New coupon form */}
      <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-gray-900">Novo Cupom</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Codigo</label>
            <input
              type="text"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="EX: DESCONTO10"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono uppercase"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Tipo</label>
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value as PromoCode["discountType"] })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {Object.entries(DISCOUNT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {form.discountType !== "free_delivery" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                {form.discountType === "percentage" ? "Percentual (%)" : "Valor (R$)"}
              </label>
              <input
                type="number"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                min="0"
                step={form.discountType === "percentage" ? "1" : "0.50"}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Pedido minimo (R$)</label>
            <input
              type="number"
              value={form.minOrder}
              onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
              min="0"
              step="0.50"
              placeholder="0"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Limite de usos</label>
            <input
              type="number"
              value={form.maxUses}
              onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
              min="1"
              placeholder="Ilimitado"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Expira em</label>
            <input
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <button
            onClick={handleAdd}
            disabled={saving || !form.code || (!form.discountValue && form.discountType !== "free_delivery")}
            className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Criar Cupom
          </button>
          {message && (
            <span className={`text-sm ${message.includes("sucesso") ? "text-green-600" : "text-red-600"}`}>
              {message}
            </span>
          )}
        </div>
      </section>

      {/* List */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-gray-900">Cupons Cadastrados</h2>
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-gray-100" />
            ))}
          </div>
        ) : codes.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhum cupom cadastrado.</p>
        ) : (
          <div className="space-y-2">
            {codes.map((code) => (
              <div
                key={code.id}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 ${
                  code.active ? "border-gray-100 bg-gray-50" : "border-gray-100 bg-gray-100 opacity-60"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-gray-900">{code.code}</span>
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">
                      {formatDiscount(code)}
                    </span>
                    {!code.active && (
                      <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-500">Inativo</span>
                    )}
                  </div>
                  <div className="mt-0.5 flex gap-3 text-xs text-gray-500">
                    {code.minOrder > 0 && <span>Min: {formatCurrency(code.minOrder)}</span>}
                    <span>Usado: {code.usedCount}{code.maxUses ? `/${code.maxUses}` : ""}</span>
                    {code.expiresAt && (
                      <span>Expira: {new Date(code.expiresAt).toLocaleDateString("pt-BR")}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActive(code)}
                    className={`transition-colors ${code.active ? "text-green-600 hover:text-green-800" : "text-gray-400 hover:text-green-600"}`}
                    title={code.active ? "Desativar" : "Ativar"}
                  >
                    {code.active ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                  </button>
                  <button
                    onClick={() => handleDelete(code.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
