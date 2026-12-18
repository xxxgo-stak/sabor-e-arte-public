"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { RefreshCw, Bell, Printer } from "lucide-react";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus, OrderAdmin } from "@/types/order";

const STATUS_OPTIONS: OrderStatus[] = [
  "recebido",
  "preparando",
  "saiu_entrega",
  "entregue",
  "cancelado",
];

export default function AdminPedidosPage() {
  const [orders, setOrders] = useState<OrderAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [previousCount, setPreviousCount] = useState(0);
  const [countdown, setCountdown] = useState(10);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  function printOrder(order: OrderAdmin) {
    const content = `
      <html><head><title>Pedido #${order.id.slice(-8).toUpperCase()}</title>
      <style>
        body { font-family: monospace; font-size: 13px; padding: 16px; max-width: 300px; }
        h2 { font-size: 16px; margin: 0 0 8px; }
        .divider { border-top: 1px dashed #000; margin: 8px 0; }
        .row { display: flex; justify-content: space-between; }
        .bold { font-weight: bold; }
        .center { text-align: center; }
      </style></head>
      <body>
        <div class="center"><h2>PEDIDO #${order.id.slice(-8).toUpperCase()}</h2>
        <div>${new Date(order.createdAt).toLocaleString("pt-BR")}</div></div>
        <div class="divider"></div>
        <div><b>${order.customerName}</b></div>
        <div>${order.customerPhone}</div>
        <div>${order.customerAddress}</div>
        <div class="divider"></div>
        ${order.items.map(i => `<div class="row"><span>${i.quantity}x ${i.name}</span><span>R$ ${(i.price * i.quantity).toFixed(2)}</span></div>`).join("")}
        <div class="divider"></div>
        <div class="row"><span>Entrega</span><span>R$ ${order.deliveryFee.toFixed(2)}</span></div>
        <div class="row bold"><span>TOTAL</span><span>R$ ${order.total.toFixed(2)}</span></div>
        <div class="divider"></div>
        <div>Pagamento: ${order.paymentMethod.toUpperCase()}</div>
        ${order.notes ? `<div>Obs: ${order.notes}</div>` : ""}
      </body></html>
    `;
    const win = window.open("", "_blank", "width=400,height=600");
    if (win) { win.document.write(content); win.document.close(); win.print(); }
  }

  const fetchOrders = useCallback(async () => {
    try {
      const url =
        statusFilter === "all"
          ? "/api/orders"
          : `/api/orders?status=${statusFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data);

      // Sound notification for new orders
      if (data.length > previousCount && previousCount > 0) {
        try {
          const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          [880, 660, 880].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = freq;
            osc.type = "sine";
            const t = ctx.currentTime + i * 0.18;
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(0.4, t + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
            osc.start(t);
            osc.stop(t + 0.18);
          });
        } catch {
          // Ignore audio errors
        }
      }
      setPreviousCount(data.length);
    } catch {
      // Ignore fetch errors
    } finally {
      setLoading(false);
    }
  }, [statusFilter, previousCount]);

  useEffect(() => {
    fetchOrders();
    setCountdown(10);

    const interval = setInterval(() => {
      fetchOrders();
      setCountdown(10);
    }, 10000);

    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 10));
    }, 1000);

    return () => {
      clearInterval(interval);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [fetchOrders]);

  async function updateStatus(orderId: string, status: OrderStatus) {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchOrders();
    } catch {
      alert("Erro ao atualizar status");
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <Bell className="h-5 w-5 text-gray-400" />
        </div>
        <button
          onClick={() => { fetchOrders(); setCountdown(10); }}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw className="h-4 w-4" />
          Atualizar <span className="text-xs text-gray-400">({countdown}s)</span>
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-2 overflow-x-auto">
        <button
          onClick={() => setStatusFilter("all")}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
            statusFilter === "all"
              ? "bg-gray-900 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Todos
        </button>
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
              statusFilter === status
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {status === "saiu_entrega" ? "Em Entrega" : status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Orders */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-lg border p-4">
              <div className="h-4 w-1/3 rounded bg-gray-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <p className="py-12 text-center text-gray-500">
          Nenhum pedido encontrado
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-lg border border-gray-200 bg-white p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-medium text-gray-900">
                      #{order.id.slice(-8).toUpperCase()}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {order.customerName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.customerPhone}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.customerAddress}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(order.total)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div className="mt-3 border-t border-gray-100 pt-3">
                <div className="space-y-1">
                  {order.items.map((item) => (
                    <p key={item.id} className="text-sm text-gray-600">
                      {item.quantity}x {item.name} -{" "}
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  ))}
                </div>

                {order.notes && (
                  <p className="mt-2 text-sm italic text-gray-500">
                    Obs: {order.notes}
                  </p>
                )}
              </div>

              {/* Status update buttons */}
              {order.status !== "entregue" && order.status !== "cancelado" && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                  {order.status === "recebido" && (
                    <button
                      onClick={() => updateStatus(order.id, "preparando")}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                      Preparar
                    </button>
                  )}
                  {order.status === "preparando" && (
                    <button
                      onClick={() => updateStatus(order.id, "saiu_entrega")}
                      className="rounded-lg bg-orange-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-700"
                    >
                      Saiu para Entrega
                    </button>
                  )}
                  {order.status === "saiu_entrega" && (
                    <button
                      onClick={() => updateStatus(order.id, "entregue")}
                      className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
                    >
                      Entregue
                    </button>
                  )}
                  <button
                    onClick={() => updateStatus(order.id, "cancelado")}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => printOrder(order)}
                    className="ml-auto rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                  >
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              )}
              {(order.status === "entregue" || order.status === "cancelado") && (
                <div className="mt-3 flex justify-end border-t border-gray-100 pt-3">
                  <button
                    onClick={() => printOrder(order)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                  >
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
