"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, Plus, Trash2, PauseCircle, PlayCircle } from "lucide-react";
import { DAY_KEYS, getDayLabel } from "@/lib/business-hours";
import type { DaySchedule } from "@/lib/business-hours";
import { formatCurrency } from "@/lib/utils";

interface SettingsData {
  restaurantName: string;
  whatsappNumber: string;
  address: string;
  minimumOrder: number;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  paused: boolean;
  businessHours: Record<string, DaySchedule>;
}

interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  active: boolean;
}

export default function ConfiguracoesPage() {
  const [settings, setSettings] = useState<SettingsData>({
    restaurantName: "",
    whatsappNumber: "",
    address: "",
    minimumOrder: 0,
    deliveryEnabled: true,
    pickupEnabled: true,
    paused: false,
    businessHours: {},
  });
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [newZone, setNewZone] = useState({ name: "", fee: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/settings").then((r) => r.json()),
      fetch("/api/delivery-fee").then((r) => r.json()),
    ]).then(([settingsData, zonesData]) => {
      setSettings({
        restaurantName: settingsData.restaurantName || "",
        whatsappNumber: settingsData.whatsappNumber || "",
        address: settingsData.address || "",
        minimumOrder: settingsData.minimumOrder || 0,
        deliveryEnabled: settingsData.deliveryEnabled ?? true,
        pickupEnabled: settingsData.pickupEnabled ?? true,
        paused: settingsData.paused ?? false,
        businessHours: settingsData.businessHours || {},
      });
      if (Array.isArray(zonesData)) {
        setZones(zonesData);
      }
    });
  }, []);

  async function handleSave() {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          businessHours: JSON.stringify(settings.businessHours),
        }),
      });
      if (res.ok) {
        setMessage("Configuracoes salvas com sucesso!");
      } else {
        setMessage("Erro ao salvar configuracoes");
      }
    } catch {
      setMessage("Erro ao salvar configuracoes");
    } finally {
      setSaving(false);
    }
  }

  function updateHour(day: string, field: keyof DaySchedule, value: string | boolean) {
    setSettings((prev) => ({
      ...prev,
      businessHours: {
        ...prev.businessHours,
        [day]: {
          ...prev.businessHours[day],
          [field]: value,
        },
      },
    }));
  }

  async function addZone() {
    if (!newZone.name || !newZone.fee) return;
    try {
      const res = await fetch("/api/delivery-fee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newZone.name,
          fee: parseFloat(newZone.fee),
        }),
      });
      if (res.ok) {
        const zone = await res.json();
        setZones([...zones, zone]);
        setNewZone({ name: "", fee: "" });
      }
    } catch {
      alert("Erro ao adicionar zona");
    }
  }

  async function deleteZone(id: string) {
    try {
      await fetch(`/api/delivery-fee?id=${id}`, { method: "DELETE" });
      setZones(zones.filter((z) => z.id !== id));
    } catch {
      alert("Erro ao remover zona");
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Configuracoes</h1>

      {/* Open/Close Toggle */}
      <section className={`mb-8 rounded-xl border p-6 ${settings.paused ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50"}`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-lg font-bold ${settings.paused ? "text-red-800" : "text-green-800"}`}>
              {settings.paused ? "Restaurante Fechado" : "Restaurante Aberto"}
            </h2>
            <p className={`text-sm ${settings.paused ? "text-red-600" : "text-green-600"}`}>
              {settings.paused
                ? "Pedidos bloqueados. Clique em Abrir para voltar a aceitar pedidos."
                : "Aceitando pedidos normalmente."}
            </p>
          </div>
          <button
            onClick={async () => {
              const newPaused = !settings.paused;
              setSettings((prev) => ({ ...prev, paused: newPaused }));
              await fetch("/api/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paused: newPaused }),
              });
            }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 font-semibold text-white transition-colors ${
              settings.paused
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {settings.paused ? (
              <><PlayCircle className="h-5 w-5" /> Abrir</>
            ) : (
              <><PauseCircle className="h-5 w-5" /> Fechar</>
            )}
          </button>
        </div>
      </section>

      {/* General */}
      <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-gray-900">Geral</h2>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Nome do Restaurante
            </label>
            <input
              type="text"
              value={settings.restaurantName}
              onChange={(e) =>
                setSettings({ ...settings, restaurantName: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Numero WhatsApp (com codigo do pais)
            </label>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) =>
                setSettings({ ...settings, whatsappNumber: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              placeholder="5511999999999"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Endereco
            </label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) =>
                setSettings({ ...settings, address: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Pedido Minimo (R$)
            </label>
            <input
              type="number"
              value={settings.minimumOrder}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  minimumOrder: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              min="0"
              step="0.01"
            />
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.deliveryEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, deliveryEnabled: e.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300 text-brand-600"
              />
              <span className="text-sm text-gray-700">Entrega habilitada</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.pickupEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, pickupEnabled: e.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300 text-brand-600"
              />
              <span className="text-sm text-gray-700">Retirada habilitada</span>
            </label>
          </div>
        </div>
      </section>

      {/* Business Hours */}
      <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-gray-900">
          Horario de Funcionamento
        </h2>
        <div className="space-y-3">
          {DAY_KEYS.map((day) => {
            const schedule = settings.businessHours[day] || {
              open: "11:00",
              close: "23:00",
              closed: false,
            };
            return (
              <div key={day} className="flex items-center gap-3">
                <span className="w-24 text-sm font-medium text-gray-700">
                  {getDayLabel(day)}
                </span>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={!schedule.closed}
                    onChange={(e) => updateHour(day, "closed", !e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-brand-600"
                  />
                  <span className="text-xs text-gray-500">Aberto</span>
                </label>
                {!schedule.closed && (
                  <>
                    <input
                      type="time"
                      value={schedule.open}
                      onChange={(e) => updateHour(day, "open", e.target.value)}
                      className="rounded border border-gray-300 px-2 py-1 text-sm"
                    />
                    <span className="text-sm text-gray-500">ate</span>
                    <input
                      type="time"
                      value={schedule.close}
                      onChange={(e) => updateHour(day, "close", e.target.value)}
                      className="rounded border border-gray-300 px-2 py-1 text-sm"
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Delivery Zones */}
      <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-gray-900">
          Zonas de Entrega
        </h2>

        <div className="mb-4 flex gap-2">
          <input
            type="text"
            value={newZone.name}
            onChange={(e) => setNewZone({ ...newZone, name: e.target.value })}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Nome da zona (ex: Centro)"
          />
          <input
            type="number"
            value={newZone.fee}
            onChange={(e) => setNewZone({ ...newZone, fee: e.target.value })}
            className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Taxa (R$)"
            min="0"
            step="0.50"
          />
          <button
            onClick={addZone}
            className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
            >
              <span className="text-sm text-gray-700">{zone.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(zone.fee)}
                </span>
                <button
                  onClick={() => deleteZone(zone.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Save */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Salvar Configuracoes
        </button>
        {message && (
          <span
            className={`text-sm ${message.includes("sucesso") ? "text-green-600" : "text-red-600"}`}
          >
            {message}
          </span>
        )}
      </div>
    </div>
  );
}
