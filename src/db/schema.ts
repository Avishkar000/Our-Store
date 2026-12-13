import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// Legacy users/cart tables are retained so an existing database from the
// original project can be upgraded without deleting its existing records.
// The new storefront does not use accounts, sessions or cart rows.
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  googleId: text("google_id").unique(),
  role: text("role"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // Nullable for guest-created listings; old account-linked rows are retained.
    sellerId: uuid("seller_id").references(() => users.id, { onDelete: "cascade" }),
    sellerName: text("seller_name").notNull().default("Local Shop"),
    // Used only by the server to send order notifications; never shown publicly.
    sellerEmail: text("seller_email").notNull().default(""),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    category: text("category").notNull(),
    price: integer("price").notNull(),
    stock: integer("stock").notNull().default(0),
    thumbnail: text("thumbnail").notNull().default(""),
    images: jsonb("images").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("products_category_idx").on(table.category),
    index("products_seller_idx").on(table.sellerId),
    index("products_created_idx").on(table.createdAt),
  ],
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("cart_user_product_idx").on(table.userId, table.productId)],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // Guest checkout has no userId; old signed-in orders are retained.
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    total: integer("total").notNull(),
    paymentMethod: text("payment_method").notNull().default("cod"),
    paymentStatus: text("payment_status").notNull().default("cod_pending"),
    paymentRef: text("payment_ref"),
    shipName: text("ship_name").notNull(),
    shipPhone: text("ship_phone").notNull().default(""),
    shipAddress: text("ship_address").notNull(),
    shipCity: text("ship_city").notNull().default(""),
    shipPincode: text("ship_pincode").notNull().default(""),
    landmark: text("landmark").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("orders_user_idx").on(table.userId), index("orders_created_idx").on(table.createdAt)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    sellerId: uuid("seller_id").references(() => users.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    thumbnail: text("thumbnail").notNull().default(""),
    price: integer("price").notNull(),
    quantity: integer("quantity").notNull(),
    status: text("status").notNull().default("placed"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId), index("order_items_seller_idx").on(table.sellerId)],
);
