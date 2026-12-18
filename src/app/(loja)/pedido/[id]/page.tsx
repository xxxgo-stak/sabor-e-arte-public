"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Copy, Check as CheckIcon } from "lucide-react";
import Link from "next/link";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

interface OrderData {
  id: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  deliveryFee: number;
  createdAt: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
}

export default function OrderTrackingPage() {
  const params = useParams();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  function fetchOrder() {
    fetch(`/api/orders/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 15000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  function copyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (loading) {
    return (
      <div className="container-app py-12 text-center">
        <div className="animate-pulse space-y-4">
          <div className="mx-auto h-8 w-48 rounded bg-gray-200" />
          <div className="mx-auto h-4 w-32 rounded bg-gray-200" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-app py-12 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Pedido nao encontrado</h1>
        <Link href="/" className="mt-4 inline-block text-brand-600 hover:text-brand-700">
          Voltar ao cardapio
        </Link>
      </div>
    );
  }

  return (
    <div className="container-app py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/" className="rounded-lg p-2 text-gray-600 hover:bg-gray-100">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Acompanhar Pedido</h1>
      </div>

      <div className="mx-auto max-w-lg space-y-4">
        {/* Header card */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Pedido</p>
              <p className="font-mono text-lg font-bold text-gray-900">
                #{order.id.slice(-8).toUpperCase()}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-sm text-gray-500">
            {new Date(order.createdAt).toLocaleString("pt-BR", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </p>
        </div>

        {/* Timeline */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-base font-bold text-gray-900">Status do Pedido</h2>
          <OrderTimeline status={order.status} />
        </div>

        {/* Items */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-base font-bold text-gray-900">Itens do Pedido</h2>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm text-gray-600">
                <span>{item.quantity}x {item.name}</span>
                <span>{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-1 border-t border-gray-100 pt-4">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>Entrega</span>
              <span>{formatCurrency(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-gray-900">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Share */}
        <button
          onClick={copyLink}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          {copied ? (
            <>
              <CheckIcon className="h-4 w-4 text-green-600" />
              <span className="text-green-600">Link copiado!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Compartilhar rastreio do pedido
            </>
          )}
        </button>
      </div>
    </div>
  );
}
