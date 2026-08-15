import { apiRequest } from "./http";
import type { Product } from "@/lib/products";

type ApiProduct = Omit<Product, "id"> & { _id: string };

function toProduct(doc: ApiProduct): Product {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export interface ProductFilters {
  category?: string;
  condition?: string;
  gender?: string;
  search?: string;
  featured?: boolean;
  /** Admin-only — requires an authenticated admin session to have any effect. */
  includeHidden?: boolean;
}

function toQueryString(filters: ProductFilters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.condition) params.set("condition", filters.condition);
  if (filters.gender) params.set("gender", filters.gender);
  if (filters.search) params.set("search", filters.search);
  if (filters.featured !== undefined) params.set("featured", String(filters.featured));
  if (filters.includeHidden) params.set("includeHidden", "true");
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export type ProductInput = Omit<Product, "id" | "slug" | "originalPrice"> & {
  slug?: string;
  originalPrice?: number | null;
};

export const productsService = {
  async list(filters?: ProductFilters) {
    const docs = await apiRequest<ApiProduct[]>(`/products${toQueryString(filters)}`);
    return docs.map(toProduct);
  },

  async get(slug: string) {
    const doc = await apiRequest<ApiProduct>(`/products/${slug}`);
    return toProduct(doc);
  },

  async create(input: ProductInput) {
    const doc = await apiRequest<ApiProduct>("/products", { method: "POST", body: input });
    return toProduct(doc);
  },

  async update(id: string, input: Partial<ProductInput>) {
    const doc = await apiRequest<ApiProduct>(`/products/${id}`, { method: "PUT", body: input });
    return toProduct(doc);
  },

  async remove(id: string) {
    return apiRequest<null>(`/products/${id}`, { method: "DELETE" });
  },

  async bulkCreate(products: ProductInput[]) {
    const result = await apiRequest<{ created: ApiProduct[]; failed: BulkImportFailure[] }>(
      "/products/bulk",
      { method: "POST", body: { products } },
    );
    return { created: result.created.map(toProduct), failed: result.failed };
  },
};

export interface BulkImportFailure {
  row: number;
  name: string;
  error: string;
}
