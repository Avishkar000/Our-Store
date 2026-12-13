export const CATEGORIES = [
  { slug: "grocery", name: "Grocery & Daily Needs", icon: "🛒" },
  { slug: "fruits-vegetables", name: "Fruits & Vegetables", icon: "🥬" },
  { slug: "dairy-bakery", name: "Dairy & Bakery", icon: "🥛" },
  { slug: "snacks", name: "Snacks & Packaged Food", icon: "🍪" },
  { slug: "electronics", name: "Electronics", icon: "🔌" },
  { slug: "clothing-fashion", name: "Clothing & Fashion", icon: "👕" },
  { slug: "home-kitchen", name: "Home & Kitchen", icon: "🏠" },
  { slug: "books-stationery", name: "Books & Stationery", icon: "📚" },
  { slug: "sports-outdoors", name: "Sports & Outdoors", icon: "⚽" },
  { slug: "beauty-personal-care", name: "Beauty & Personal Care", icon: "🧴" },
  { slug: "toys-games", name: "Toys & Games", icon: "🧸" },
  { slug: "other", name: "Other Items", icon: "📦" },
] as const;

export function categoryName(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug)?.name ?? slug;
}

export function formatPrice(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function shortOrderId(id: string) {
  return id.slice(0, 8).toUpperCase();
}
