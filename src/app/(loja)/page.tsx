"use client";

import { useState, useEffect, useMemo } from "react";
import { CategoryTabs } from "@/components/menu/CategoryTabs";
import { SearchBar } from "@/components/menu/SearchBar";
import { MenuItemGrid } from "@/components/menu/MenuItemGrid";
import { useDebounce } from "@/hooks/useDebounce";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface MenuItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  featured: boolean;
  averageRating: number | null;
  reviewCount: number;
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

export default function CardapioPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(searchQuery);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/menu-items").then((r) => r.json()),
    ])
      .then(([cats, menuItems]) => {
        setCategories(cats);
        setItems(menuItems);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    let result = items;

    if (activeCategory) {
      result = result.filter((i) => i.category.slug === activeCategory);
    }

    if (debouncedSearch.trim()) {
      const search = debouncedSearch.toLowerCase();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(search) ||
          i.description?.toLowerCase().includes(search)
      );
    }

    return result;
  }, [items, activeCategory, debouncedSearch]);

  const featuredItems = useMemo(
    () => items.filter((i) => i.featured && i.available),
    [items]
  );

  if (loading) {
    return (
      <div className="container-app py-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl border border-gray-200 bg-white"
            >
              <div className="aspect-[4/3] bg-gray-200" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-3/4 rounded bg-gray-200" />
                <div className="h-3 w-1/2 rounded bg-gray-200" />
                <div className="h-5 w-1/3 rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-6">
      {/* Featured */}
      {featuredItems.length > 0 && !activeCategory && !debouncedSearch && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-bold text-gray-900">Destaques</h2>
          <MenuItemGrid items={featuredItems} />
        </section>
      )}

      {/* Search & Filters */}
      <div className="mb-6 space-y-4">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        <CategoryTabs
          categories={categories}
          activeSlug={activeCategory}
          onSelect={setActiveCategory}
        />
      </div>

      {/* Menu Items */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-900">
          {activeCategory
            ? categories.find((c) => c.slug === activeCategory)?.name ??
              "Cardapio"
            : "Cardapio Completo"}
        </h2>
        <MenuItemGrid items={filteredItems} />
      </section>
    </div>
  );
}
