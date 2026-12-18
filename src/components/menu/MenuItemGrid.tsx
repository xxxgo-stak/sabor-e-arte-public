import { MenuItemCard } from "./MenuItemCard";

interface MenuItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  averageRating: number | null;
  reviewCount: number;
}

interface MenuItemGridProps {
  items: MenuItem[];
}

export function MenuItemGrid({ items }: MenuItemGridProps) {
  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-500">Nenhum item encontrado.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <MenuItemCard key={item.id} {...item} />
      ))}
    </div>
  );
}
