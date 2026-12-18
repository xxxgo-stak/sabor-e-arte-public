"use client";

import { MessageCircle, Loader2 } from "lucide-react";

interface WhatsAppButtonProps {
  onClick: () => void;
  loading: boolean;
  disabled: boolean;
}

export function WhatsAppButton({
  onClick,
  loading,
  disabled,
}: WhatsAppButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-4 text-lg font-bold text-white transition-colors hover:bg-green-700 disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="h-6 w-6 animate-spin" />
      ) : (
        <MessageCircle className="h-6 w-6" />
      )}
      {loading ? "Enviando pedido..." : "Enviar pelo WhatsApp"}
    </button>
  );
}
