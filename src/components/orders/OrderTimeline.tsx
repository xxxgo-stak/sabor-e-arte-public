import { Check, Clock, ChefHat, Truck, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

interface OrderTimelineProps {
  status: OrderStatus;
}

const STEPS = [
  { key: "recebido" as const, label: "Pedido Recebido", icon: Clock, estimate: "Confirmado!" },
  { key: "preparando" as const, label: "Preparando", icon: ChefHat, estimate: "Aprox. 20-30 min" },
  { key: "saiu_entrega" as const, label: "Saiu para Entrega", icon: Truck, estimate: "Aprox. 15-20 min" },
  { key: "entregue" as const, label: "Entregue", icon: Package, estimate: "Bom apetite!" },
];

const STATUS_ORDER: Record<string, number> = {
  recebido: 0,
  preparando: 1,
  saiu_entrega: 2,
  entregue: 3,
};

export function OrderTimeline({ status }: OrderTimelineProps) {
  if (status === "cancelado") {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-center">
        <p className="text-lg font-bold text-red-600">Pedido Cancelado</p>
        <p className="mt-1 text-sm text-red-500">Entre em contato com o restaurante para mais informações.</p>
      </div>
    );
  }

  const currentIndex = STATUS_ORDER[status] ?? 0;

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-5 top-5 h-[calc(100%-40px)] w-0.5 bg-gray-200" />

      <div className="space-y-6">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isComplete = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.key} className="relative flex items-start gap-4">
              <div
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all",
                  isComplete && "bg-green-600 text-white",
                  isCurrent && "bg-brand-600 text-white ring-4 ring-brand-100",
                  !isComplete && !isCurrent && "bg-gray-100 text-gray-400"
                )}
              >
                {isCurrent && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-brand-400 opacity-30" />
                )}
                {isComplete ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
              </div>

              <div className="flex-1 pt-1.5">
                <p className={cn(
                  "font-semibold",
                  (isComplete || isCurrent) ? "text-gray-900" : "text-gray-400"
                )}>
                  {step.label}
                </p>
                {isCurrent && (
                  <p className="mt-0.5 text-sm text-brand-600 font-medium">
                    {step.estimate}
                  </p>
                )}
                {isComplete && (
                  <p className="mt-0.5 text-sm text-green-600">Concluido</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
