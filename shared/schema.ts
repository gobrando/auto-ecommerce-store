import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, real, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const themeEnum = pgEnum("theme", ["minimalist", "luxury", "playful"]);
export const experimentStatusEnum = pgEnum("experiment_status", ["draft", "running", "paused", "completed"]);
export const variantTypeEnum = pgEnum("variant_type", ["headline", "description", "price", "layout", "offer"]);
export const orderStatusEnum = pgEnum("order_status", ["pending", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"]);
export const fulfillmentStatusEnum = pgEnum("fulfillment_status", ["unfulfilled", "submitted", "in_production", "shipped", "delivered", "failed"]);

export const stores = pgTable("stores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  brandStory: text("brand_story"),
  tagline: text("tagline"),
  theme: themeEnum("theme").default("minimalist"),
  logoUrl: text("logo_url"),
  primaryColor: text("primary_color").default("#3B82F6"),
  secondaryColor: text("secondary_color").default("#1E40AF"),
  isActive: boolean("is_active").default(true),
  totalVisits: integer("total_visits").default(0),
  totalConversions: integer("total_conversions").default(0),
  totalRevenue: real("total_revenue").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: varchar("store_id").notNull().references(() => stores.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  cost: real("cost"),
  imageUrl: text("image_url"),
  additionalImages: jsonb("additional_images").$type<string[]>().default([]),
  features: jsonb("features").$type<string[]>().default([]),
  faqs: jsonb("faqs").$type<{ question: string; answer: string }[]>().default([]),
  category: text("category"),
  stripeProductId: text("stripe_product_id"),
  stripePriceId: text("stripe_price_id"),
  supplierProductId: varchar("supplier_product_id").references(() => supplierProducts.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const experiments = pgTable("experiments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: varchar("store_id").notNull().references(() => stores.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  status: experimentStatusEnum("status").default("draft"),
  variantType: variantTypeEnum("variant_type").notNull(),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  winnerId: varchar("winner_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const variants = pgTable("variants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  experimentId: varchar("experiment_id").notNull().references(() => experiments.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  content: jsonb("content").$type<Record<string, any>>().default({}),
  trafficPercentage: integer("traffic_percentage").default(50),
  visits: integer("visits").default(0),
  conversions: integer("conversions").default(0),
  revenue: real("revenue").default(0),
  isControl: boolean("is_control").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  storeId: varchar("store_id").notNull().references(() => stores.id, { onDelete: "cascade" }),
  variantId: varchar("variant_id").references(() => variants.id, { onDelete: "set null" }),
  eventType: text("event_type").notNull(),
  sessionId: text("session_id"),
  revenue: real("revenue"),
  metadata: jsonb("metadata").$type<Record<string, any>>().default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const supplierProducts = pgTable("supplier_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  supplierName: text("supplier_name").notNull(),
  supplierUrl: text("supplier_url"),
  externalSku: text("external_sku"),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  tags: jsonb("tags").$type<string[]>().default([]),
  cost: real("cost").notNull(),
  suggestedRetailPrice: real("suggested_retail_price").notNull(),
  imageUrl: text("image_url"),
  additionalImages: jsonb("additional_images").$type<string[]>().default([]),
  features: jsonb("features").$type<string[]>().default([]),
  variants: jsonb("variants").$type<{ name: string; options: string[] }[]>().default([]),
  shippingTimeMin: integer("shipping_time_min").default(7),
  shippingTimeMax: integer("shipping_time_max").default(14),
  shippingRegions: jsonb("shipping_regions").$type<string[]>().default(["US", "CA", "EU"]),
  weight: text("weight"),
  dimensions: text("dimensions"),
  minOrderQuantity: integer("min_order_quantity").default(1),
  isAvailable: boolean("is_available").default(true),
  rating: real("rating").default(4.5),
  totalOrders: integer("total_orders").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  storeId: varchar("store_id").notNull().references(() => stores.id, { onDelete: "cascade" }),
  productId: varchar("product_id").notNull().references(() => products.id),
  supplierProductId: varchar("supplier_product_id").references(() => supplierProducts.id),
  quantity: integer("quantity").default(1),
  customerEmail: text("customer_email"),
  customerName: text("customer_name"),
  shippingAddress: jsonb("shipping_address").$type<{
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  }>(),
  stripeSessionId: text("stripe_session_id"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  orderStatus: orderStatusEnum("order_status").default("pending"),
  fulfillmentStatus: fulfillmentStatusEnum("fulfillment_status").default("unfulfilled"),
  totalAmount: real("total_amount").notNull(),
  costAmount: real("cost_amount"),
  profit: real("profit"),
  trackingNumber: text("tracking_number"),
  shippingCarrier: text("shipping_carrier"),
  supplierOrderId: text("supplier_order_id"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const storesRelations = relations(stores, ({ many }) => ({
  products: many(products),
  experiments: many(experiments),
  analyticsEvents: many(analyticsEvents),
}));

export const productsRelations = relations(products, ({ one }) => ({
  store: one(stores, {
    fields: [products.storeId],
    references: [stores.id],
  }),
}));

export const experimentsRelations = relations(experiments, ({ one, many }) => ({
  store: one(stores, {
    fields: [experiments.storeId],
    references: [stores.id],
  }),
  variants: many(variants),
}));

export const variantsRelations = relations(variants, ({ one }) => ({
  experiment: one(experiments, {
    fields: [variants.experimentId],
    references: [experiments.id],
  }),
}));

export const analyticsEventsRelations = relations(analyticsEvents, ({ one }) => ({
  store: one(stores, {
    fields: [analyticsEvents.storeId],
    references: [stores.id],
  }),
  variant: one(variants, {
    fields: [analyticsEvents.variantId],
    references: [variants.id],
  }),
}));

export const insertStoreSchema = createInsertSchema(stores).omit({
  id: true,
  createdAt: true,
  totalVisits: true,
  totalConversions: true,
  totalRevenue: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export const insertExperimentSchema = createInsertSchema(experiments).omit({
  id: true,
  createdAt: true,
  startedAt: true,
  endedAt: true,
  winnerId: true,
});

export const insertVariantSchema = createInsertSchema(variants).omit({
  id: true,
  createdAt: true,
  visits: true,
  conversions: true,
  revenue: true,
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({
  id: true,
  createdAt: true,
});

export const insertSupplierProductSchema = createInsertSchema(supplierProducts).omit({
  id: true,
  createdAt: true,
  totalOrders: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Store = typeof stores.$inferSelect;
export type InsertStore = z.infer<typeof insertStoreSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Experiment = typeof experiments.$inferSelect;
export type InsertExperiment = z.infer<typeof insertExperimentSchema>;
export type Variant = typeof variants.$inferSelect;
export type InsertVariant = z.infer<typeof insertVariantSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type SupplierProduct = typeof supplierProducts.$inferSelect;
export type InsertSupplierProduct = z.infer<typeof insertSupplierProductSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type Theme = "minimalist" | "luxury" | "playful";
export type ExperimentStatus = "draft" | "running" | "paused" | "completed";
export type VariantType = "headline" | "description" | "price" | "layout" | "offer";
export type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
export type FulfillmentStatus = "unfulfilled" | "submitted" | "in_production" | "shipped" | "delivered" | "failed";

export interface GeneratedBrand {
  name: string;
  tagline: string;
  brandStory: string;
  theme: Theme;
  primaryColor: string;
  secondaryColor: string;
}

export interface GeneratedProduct {
  name: string;
  description: string;
  features: string[];
  faqs: { question: string; answer: string }[];
  category: string;
}

export interface StoreWithProducts extends Store {
  products: Product[];
}

export interface ExperimentWithVariants extends Experiment {
  variants: Variant[];
}

export interface AnalyticsSummary {
  totalVisits: number;
  totalConversions: number;
  totalRevenue: number;
  conversionRate: number;
  averageOrderValue: number;
}

export interface VariantPerformance extends Variant {
  conversionRate: number;
  revenuePerVisit: number;
  isWinning: boolean;
  statisticalSignificance: number;
}
