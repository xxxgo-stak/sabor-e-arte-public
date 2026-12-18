"use client";

import { useState, useEffect } from "react";
import {
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Clock,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface AnalyticsData {
  ordersToday: number;
  revenueToday: number;
  averageTicket: number;
  pendingOrders: number;
  ordersPerDay: Array<{ date: string; count: number; revenue: number }>;
  topItems: Array<{ name: string; count: number }>;
  ordersByDayOfWeek: Array<{ day: string; count: number }>;
  ordersByCategory: Array<{ category: string; count: number }>;
}

const PIE_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#eab308", "#8b5cf6", "#ef4444"];

const STAT_CARDS = [
  { key: "ordersToday", label: "Pedidos Hoje", icon: ShoppingBag, color: "bg-blue-500" },
  { key: "revenueToday", label: "Faturamento Hoje", icon: DollarSign, color: "bg-green-500", currency: true },
  { key: "averageTicket", label: "Ticket Medio", icon: TrendingUp, color: "bg-brand-500", currency: true },
  { key: "pendingOrders", label: "Pedidos Pendentes", icon: Clock, color: "bg-yellow-500" },
] as const;

export default function AdminDashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30");

  useEffect(() => {
    fetch(`/api/analytics?days=${period}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [period]);

  if (loading || !data) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border p-6">
              <div className="h-4 w-1/2 rounded bg-gray-200" />
              <div className="mt-2 h-8 w-1/3 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <select
          value={period}
          onChange={(e) => { setPeriod(e.target.value); setLoading(true); }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="1">Hoje</option>
          <option value="7">Ultimos 7 dias</option>
          <option value="30">Ultimos 30 dias</option>
          <option value="90">Ultimos 90 dias</option>
        </select>
      </div>

      {/* Stat Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const value = data[card.key];
          return (
            <div
              key={card.key}
              className="rounded-xl border border-gray-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.label}
                </p>
                <div
                  className={`rounded-lg ${card.color} p-2 text-white`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {"currency" in card && card.currency
                  ? formatCurrency(value as number)
                  : value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1: Revenue + Orders per Day */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Faturamento
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.ordersPerDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                tickFormatter={(v) => {
                  const d = new Date(v);
                  return `${d.getDate()}/${d.getMonth() + 1}`;
                }}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value: number) => formatCurrency(value)}
                labelFormatter={(label) =>
                  new Date(label).toLocaleDateString("pt-BR")
                }
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#f97316"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Orders per Day */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Pedidos por Dia
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.ordersPerDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                tickFormatter={(v) => {
                  const d = new Date(v);
                  return `${d.getDate()}/${d.getMonth() + 1}`;
                }}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                labelFormatter={(label) =>
                  new Date(label).toLocaleDateString("pt-BR")
                }
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2: Top Items + Category + Day of Week */}
      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        {/* Top Items */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Mais Pedidos
          </h2>
          <div className="space-y-3">
            {data.topItems.map((item, i) => {
              const maxCount = data.topItems[0]?.count || 1;
              const width = (item.count / maxCount) * 100;
              return (
                <div key={i}>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.name}</span>
                    <span className="font-medium text-gray-900">
                      {item.count}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-brand-500"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Orders by Category */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Vendas por Categoria
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data.ordersByCategory}
                dataKey="count"
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                label={({ category, percent }) =>
                  `${category} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {data.ordersByCategory.map((_, i) => (
                  <Cell
                    key={i}
                    fill={PIE_COLORS[i % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by Day of Week */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Pedidos por Dia da Semana
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.ordersByDayOfWeek}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
