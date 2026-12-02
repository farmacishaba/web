export type Category = {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  path: string;
  level: number;
  description: string | null;
  imageUrl: string | null;
};

export type CategoryNode = Category & { children: CategoryNode[] };

export type Brand = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  mainCategoryId: string | null;
  isFeatured: boolean;
};

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  brandName: string | null;
  brandSlug: string | null;
  shortDescription: string | null;
  price: number;
  oldPrice: number | null;
  inStock: boolean;
  image: string | null;
};

export type ProductDetail = ProductCardData & {
  sku: string | null;
  description: string | null;
  usage: string | null;
  ingredients: string | null;
  warnings: string | null;
  images: string[];
  categoryPath: string | null;
  isPharmacy: boolean;
  related: ProductCardData[];
};

export type SortKey = "newest" | "price_asc" | "price_desc" | "name";

export type ProductQuery = {
  category?: string;
  brand?: string;
  query?: string;
  brands?: string[];
  min?: number;
  max?: number;
  inStock?: boolean;
  sort?: SortKey;
  limit?: number;
  offset?: number;
};

export type ProductResults = {
  total: number;
  items: ProductCardData[];
  brands: { slug: string; name: string; count: number }[];
  minPrice: number | null;
  maxPrice: number | null;
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  imageUrl: string | null;
  publishedAt: string | null;
};
