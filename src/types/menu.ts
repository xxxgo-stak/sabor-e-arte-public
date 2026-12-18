export interface CategoryPublic {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
}

export interface MenuItemPublic {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
  featured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  averageRating: number | null;
  reviewCount: number;
}

export interface MenuItemAdmin extends MenuItemPublic {
  categoryId: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
