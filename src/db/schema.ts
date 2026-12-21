import {
  pgTable, serial, text, integer, boolean, timestamp, pgEnum, uniqueIndex, index, pgSequence,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const orderStatus = pgEnum("order_status", [
  "pending", "confirmed", "shipped", "delivered", "cancelled", "returned",
]);
export const paymentMethod = pgEnum("payment_method", ["cod", "zaincash"]);
export const couponType = pgEnum("coupon_type", ["percent", "fixed"]);

export const orderNumberSeq = pgSequence("order_number_seq", { startWith: 10001 });

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  image: text("image"),
  sort: integer("sort").notNull().default(0),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => categories.id),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull().default("general"),
  price: integer("price").notNull(),
  comparePrice: integer("compare_price"),
  optionLabel: text("option_label"),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("products_category_idx").on(t.categoryId)]);

export const productImages = pgTable("product_images", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  alt: text("alt").notNull().default(""),
  sort: integer("sort").notNull().default(0),
}, (t) => [index("images_product_idx").on(t.productId)]);

export const variants = pgTable("variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  color: text("color").notNull().default(""),
  size: text("size").notNull().default(""),
  price: integer("price"),
  stock: integer("stock").notNull().default(0),
}, (t) => [
  uniqueIndex("variants_unique").on(t.productId, t.color, t.size),
  index("variants_product_idx").on(t.productId),
]);

export const provinces = pgTable("provinces", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  shippingFee: integer("shipping_fee").notNull(),
  deliveryDays: text("delivery_days").notNull().default("1–3 أيام"),
  sort: integer("sort").notNull().default(0),
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  type: couponType("type").notNull().default("percent"),
  value: integer("value").notNull(),
  minOrder: integer("min_order").notNull().default(0),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  number: text("number").notNull().unique(),
  token: text("token").notNull(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  province: text("province").notNull(),
  area: text("area").notNull(),
  address: text("address").notNull(),
  notes: text("notes").notNull().default(""),
  subtotal: integer("subtotal").notNull(),
  shipping: integer("shipping").notNull(),
  discount: integer("discount").notNull().default(0),
  total: integer("total").notNull(),
  couponCode: text("coupon_code"),
  paymentMethod: paymentMethod("payment_method").notNull().default("cod"),
  status: orderStatus("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("orders_phone_idx").on(t.phone), index("orders_created_idx").on(t.createdAt)]);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  variantId: integer("variant_id").references(() => variants.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  variantLabel: text("variant_label").notNull().default(""),
  image: text("image"),
  unitPrice: integer("unit_price").notNull(),
  qty: integer("qty").notNull(),
}, (t) => [index("items_order_idx").on(t.orderId)]);

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* إعدادات المتجر (مثل رقم الواتساب) تنحفظ هنا، مو بالكود */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({ products: many(products) }));
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  images: many(productImages),
  variants: many(variants),
}));
export const imagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));
export const variantsRelations = relations(variants, ({ one }) => ({
  product: one(products, { fields: [variants.productId], references: [products.id] }),
}));
export const ordersRelations = relations(orders, ({ many }) => ({ items: many(orderItems) }));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));
