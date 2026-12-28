export interface ProductVariant {
  id?: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  minStockAlert: number;
  weightKg?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  color?: string | null;
  material?: string | null;
  image?: string | null;
}

export interface ProductImage {
  id?: string;
  url: string;
  alt?: string | null;
  sortOrder?: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  _count?: { products: number };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  shortDescription?: string | null;
  price: number;
  compareAtPrice?: number | null;
  isPublished: boolean;
  isAcademyRecommended: boolean;
  masterComment?: string | null;
  categoryId: string;
  category?: { id: string; name: string; slug: string } | null;
  variants: ProductVariant[];
  images: ProductImage[];
  createdAt: string;
  updatedAt?: string;
}

export function slugifyText(val: string): string {
  return val
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
