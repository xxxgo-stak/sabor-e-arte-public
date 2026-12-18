"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Minus, Plus, Star, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/utils";

interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

interface ItemDetail {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  category: { id: string; name: string; slug: string };
  averageRating: number | null;
  reviewCount: number;
  reviews: Review[];
}

export default function ItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/menu-items/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setItem)
      .catch(() => router.push("/"))
      .finally(() => setLoading(false));
  }, [params.id, router]);

  function handleAddToCart() {
    if (!item) return;
    for (let i = 0; i < quantity; i++) {
      addItem({
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
      });
    }
    setQuantity(1);
  }

  if (loading || !item) {
    return (
      <div className="container-app py-8">
        <div className="animate-pulse">
          <div className="h-64 rounded-xl bg-gray-200" />
          <div className="mt-4 space-y-3">
            <div className="h-8 w-1/2 rounded bg-gray-200" />
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-6 w-1/4 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-6">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </button>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl text-gray-300">
              🍽️
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <span className="text-sm font-medium text-brand-600">
            {item.category.name}
          </span>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            {item.name}
          </h1>

          {item.averageRating !== null && item.reviewCount > 0 && (
            <div className="mt-2 flex items-center gap-1.5">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-gray-900">
                {item.averageRating.toFixed(1)}
              </span>
              <span className="text-sm text-gray-500">
                ({item.reviewCount} avaliacoes)
              </span>
            </div>
          )}

          {item.description && (
            <p className="mt-4 text-gray-600">{item.description}</p>
          )}

          <p className="mt-6 text-3xl font-bold text-brand-600">
            {formatCurrency(item.price)}
          </p>

          {/* Add to cart */}
          {item.available ? (
            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center rounded-lg border border-gray-300">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <ShoppingBag className="h-5 w-5" />
                Adicionar - {formatCurrency(item.price * quantity)}
              </button>
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-center font-medium text-red-600">
              Item indisponivel no momento
            </p>
          )}
        </div>
      </div>

      {/* Reviews */}
      {item.reviews.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Avaliacoes ({item.reviewCount})
          </h2>
          <div className="space-y-4">
            {item.reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-lg border border-gray-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    {review.customerName}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-gray-600">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
