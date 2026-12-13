import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getProductImageUrl } from "@/lib/storage";

export type ProductListItem = {
  id: string;
  sellerName: string;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  thumbnail: string;
  createdAt: Date;
};

async function withPhotoUrl(product: ProductListItem): Promise<ProductListItem> {
  return {
    ...product,
    thumbnail: product.thumbnail ? await getProductImageUrl(product.thumbnail) : "",
  };
}

export async function listProducts(options: { q?: string; category?: string; limit?: number } = {}) {
  const filters = [];
  if (options.category) filters.push(eq(products.category, options.category));
  if (options.q) {
    const term = `%${options.q.replace(/[\\%_]/g, "\\$&")}%`;
    filters.push(or(ilike(products.title, term), ilike(products.sellerName, term))!);
  }

  let query = db.select().from(products).orderBy(desc(products.createdAt)).$dynamic();
  if (filters.length) query = query.where(and(...filters));
  if (options.limit) query = query.limit(options.limit);
  const rows = (await query) as ProductListItem[];
  return Promise.all(rows.map(withPhotoUrl));
}

export async function getProduct(id: string) {
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return product ? withPhotoUrl(product as ProductListItem) : null;
}
