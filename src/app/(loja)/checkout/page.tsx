"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Tag, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { AddressForm } from "@/components/checkout/AddressForm";
import { PaymentMethodSelect } from "@/components/checkout/PaymentMethodSelect";
import { WhatsAppButton } from "@/components/checkout/WhatsAppButton";
import { CartSummary } from "@/components/cart/CartSummary";
import { formatCurrency } from "@/lib/utils";

interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [address, setAddress] = useState({
    customerName: "",
    customerPhone: "",
    street: "",
    number: "",
    neighborhood: "",
    complement: "",
    reference: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("pix");
  const [changeFor, setChangeFor] = useState("");
  const [notes, setNotes] = useState("");
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>([]);
  const [selectedZone, setSelectedZone] = useState("");
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoCodeApplied, setPromoCodeApplied] = useState<{
    code: string;
    discountType: string;
    discountValue: number;
  } | null>(null);
  const [promoCodeError, setPromoCodeError] = useState("");
  const [promoCodeLoading, setPromoCodeLoading] = useState(false);

  useEffect(() => {
    fetch("/api/delivery-fee")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDeliveryZones(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const zone = deliveryZones.find((z) => z.name === selectedZone);
    setDeliveryFee(zone?.fee ?? 0);
  }, [selectedZone, deliveryZones]);

  function calcDiscount(): number {
    if (!promoCodeApplied) return 0;
    if (promoCodeApplied.discountType === "percentage") {
      return Math.round(subtotal * (promoCodeApplied.discountValue / 100) * 100) / 100;
    }
    if (promoCodeApplied.discountType === "fixed") {
      return Math.min(promoCodeApplied.discountValue, subtotal);
    }
    if (promoCodeApplied.discountType === "free_delivery") {
      return deliveryFee;
    }
    return 0;
  }

  async function applyPromoCode() {
    if (!promoCodeInput.trim()) return;
    setPromoCodeLoading(true);
    setPromoCodeError("");
    try {
      const res = await fetch(
        `/api/promo-codes/validate?code=${encodeURIComponent(promoCodeInput.trim())}&total=${subtotal}`
      );
      const data = await res.json();
      if (res.ok) {
        setPromoCodeApplied(data);
        setPromoCodeInput("");
      } else {
        setPromoCodeError(data.error || "Cupom invalido");
      }
    } catch {
      setPromoCodeError("Erro ao validar cupom");
    } finally {
      setPromoCodeLoading(false);
    }
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {};

    if (!address.customerName.trim()) newErrors.customerName = "Nome obrigatorio";
    if (!address.customerPhone.trim() || address.customerPhone.length < 10)
      newErrors.customerPhone = "Telefone invalido";
    if (!address.street.trim()) newErrors.street = "Rua obrigatoria";
    if (!address.number.trim()) newErrors.number = "Numero obrigatorio";
    if (!address.neighborhood.trim())
      newErrors.neighborhood = "Bairro obrigatorio";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (submitted || loading) return;
    if (!validate()) return;
    if (items.length === 0) return;

    setLoading(true);

    try {
      const fullAddress = [
        `${address.street}, ${address.number}`,
        address.complement,
        address.neighborhood,
        address.reference ? `Ref: ${address.reference}` : "",
      ]
        .filter(Boolean)
        .join(" - ");

      const orderData = {
        customerName: address.customerName,
        customerPhone: address.customerPhone,
        customerAddress: fullAddress,
        neighborhoodOrZone: selectedZone || address.neighborhood,
        paymentMethod,
        changeFor: changeFor ? parseFloat(changeFor) : null,
        notes: notes || null,
        promoCode: promoCodeApplied?.code ?? null,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
        })),
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error("Erro ao criar pedido");
      }

      const result = await response.json();

      setSubmitted(true);

      // Open WhatsApp
      if (result.whatsappUrl) {
        window.open(result.whatsappUrl, "_blank");
      }

      clearCart();
      router.push(`/pedido/${result.orderId}`);
    } catch {
      alert("Erro ao enviar pedido. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-app flex flex-col items-center justify-center py-20">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          Carrinho Vazio
        </h1>
        <p className="mb-6 text-gray-500">
          Adicione itens antes de finalizar o pedido
        </p>
        <Link
          href="/"
          className="rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Ver Cardapio
        </Link>
      </div>
    );
  }

  return (
    <div className="container-app py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/carrinho"
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Finalizar Pedido</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <AddressForm data={address} onChange={setAddress} errors={errors} />
          </div>

          {/* Delivery Zone */}
          {deliveryZones.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-bold text-gray-900">
                Zona de Entrega
              </h2>
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="">Selecione a regiao</option>
                {deliveryZones.map((zone) => (
                  <option key={zone.id} value={zone.name}>
                    {zone.name} - {formatCurrency(zone.fee)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <PaymentMethodSelect
              value={paymentMethod}
              onChange={setPaymentMethod}
              changeFor={changeFor}
              onChangeForChange={setChangeFor}
            />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-2 text-lg font-bold text-gray-900">
              Observacoes
            </h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              rows={3}
              placeholder="Alguma observacao? Ex: sem cebola, bem passado..."
              maxLength={500}
            />
          </div>
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-20">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Resumo do Pedido
            </h2>

            <div className="mb-4 space-y-2">
              {items.map((item) => (
                <div
                  key={item.menuItemId}
                  className="flex justify-between text-sm text-gray-600"
                >
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span>
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo code */}
            <div className="mb-4">
              {promoCodeApplied ? (
                <div className="flex items-center justify-between rounded-lg bg-green-50 px-3 py-2">
                  <div className="flex items-center gap-2 text-sm text-green-700">
                    <Tag className="h-4 w-4" />
                    <span className="font-medium">{promoCodeApplied.code}</span>
                    <span>-{formatCurrency(calcDiscount())}</span>
                  </div>
                  <button onClick={() => setPromoCodeApplied(null)} className="text-green-600 hover:text-green-800">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => { setPromoCodeInput(e.target.value.toUpperCase()); setPromoCodeError(""); }}
                      onKeyDown={(e) => e.key === "Enter" && applyPromoCode()}
                      placeholder="Cupom de desconto"
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono uppercase"
                    />
                    <button
                      onClick={applyPromoCode}
                      disabled={promoCodeLoading || !promoCodeInput.trim()}
                      className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                    >
                      {promoCodeLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Aplicar"}
                    </button>
                  </div>
                  {promoCodeError && <p className="text-xs text-red-600">{promoCodeError}</p>}
                </div>
              )}
            </div>

            <CartSummary subtotal={subtotal} deliveryFee={deliveryFee} discount={calcDiscount()} />

            <div className="mt-6">
              <WhatsAppButton
                onClick={handleSubmit}
                loading={loading}
                disabled={items.length === 0 || submitted}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
