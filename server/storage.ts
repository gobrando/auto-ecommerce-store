import { db } from "./db";
import { eq, and, desc, sql, gte } from "drizzle-orm";
import {
  stores, products, experiments, variants, analyticsEvents,
  supplierProducts, orders,
  type Store, type InsertStore,
  type Product, type InsertProduct,
  type Experiment, type InsertExperiment,
  type Variant, type InsertVariant,
  type AnalyticsEvent, type InsertAnalyticsEvent,
  type StoreWithProducts, type ExperimentWithVariants,
  type SupplierProduct, type InsertSupplierProduct,
  type Order, type InsertOrder,
} from "@shared/schema";

export interface IStorage {
  getStores(): Promise<Store[]>;
  getStore(id: string): Promise<Store | undefined>;
  getStoreBySlug(slug: string): Promise<StoreWithProducts | undefined>;
  createStore(store: InsertStore): Promise<Store>;
  updateStore(id: string, updates: Partial<InsertStore>): Promise<Store | undefined>;
  deleteStore(id: string): Promise<void>;
  
  getProducts(storeId: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<void>;
  
  getExperiments(storeId?: string): Promise<ExperimentWithVariants[]>;
  getExperiment(id: string): Promise<ExperimentWithVariants | undefined>;
  createExperiment(experiment: InsertExperiment): Promise<Experiment>;
  updateExperiment(id: string, updates: Partial<InsertExperiment>): Promise<Experiment | undefined>;
  deleteExperiment(id: string): Promise<void>;
  
  getVariants(experimentId: string): Promise<Variant[]>;
  createVariant(variant: InsertVariant): Promise<Variant>;
  updateVariant(id: string, updates: Partial<InsertVariant>): Promise<Variant | undefined>;
  
  trackEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getAnalytics(storeId: string, timeRange?: string): Promise<AnalyticsEvent[]>;
  
  getDashboardStats(): Promise<{
    totalStores: number;
    activeExperiments: number;
    totalVisits: number;
    totalConversions: number;
    totalRevenue: number;
    conversionRate: number;
  }>;
  
  getAnalyticsSummary(storeId?: string, timeRange?: string): Promise<{
    totalVisits: number;
    totalConversions: number;
    totalRevenue: number;
    conversionRate: number;
    averageOrderValue: number;
  }>;

  getSupplierProducts(category?: string, search?: string): Promise<SupplierProduct[]>;
  getSupplierProduct(id: string): Promise<SupplierProduct | undefined>;

  getOrders(storeId?: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByStripeSession(sessionId: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getStores(): Promise<Store[]> {
    return await db.select().from(stores).orderBy(desc(stores.createdAt));
  }

  async getStore(id: string): Promise<Store | undefined> {
    const [store] = await db.select().from(stores).where(eq(stores.id, id));
    return store;
  }

  async getStoreBySlug(slug: string): Promise<StoreWithProducts | undefined> {
    const [store] = await db.select().from(stores).where(eq(stores.slug, slug));
    if (!store) return undefined;
    
    const storeProducts = await db.select().from(products).where(eq(products.storeId, store.id));
    return { ...store, products: storeProducts };
  }

  async createStore(store: InsertStore): Promise<Store> {
    const [created] = await db.insert(stores).values(store).returning();
    return created;
  }

  async updateStore(id: string, updates: Partial<InsertStore>): Promise<Store | undefined> {
    const [updated] = await db.update(stores).set(updates).where(eq(stores.id, id)).returning();
    return updated;
  }

  async deleteStore(id: string): Promise<void> {
    await db.delete(stores).where(eq(stores.id, id));
  }

  async getProducts(storeId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.storeId, storeId));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [created] = await db.insert(products).values(product as any).returning();
    return created;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const [updated] = await db.update(products).set(updates as any).where(eq(products.id, id)).returning();
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getExperiments(storeId?: string): Promise<ExperimentWithVariants[]> {
    const query = storeId
      ? db.select().from(experiments).where(eq(experiments.storeId, storeId))
      : db.select().from(experiments);
    
    const exps = await query.orderBy(desc(experiments.createdAt));
    
    const result: ExperimentWithVariants[] = [];
    for (const exp of exps) {
      const expVariants = await db.select().from(variants).where(eq(variants.experimentId, exp.id));
      result.push({ ...exp, variants: expVariants });
    }
    return result;
  }

  async getExperiment(id: string): Promise<ExperimentWithVariants | undefined> {
    const [exp] = await db.select().from(experiments).where(eq(experiments.id, id));
    if (!exp) return undefined;
    
    const expVariants = await db.select().from(variants).where(eq(variants.experimentId, id));
    return { ...exp, variants: expVariants };
  }

  async createExperiment(experiment: InsertExperiment): Promise<Experiment> {
    const [created] = await db.insert(experiments).values(experiment).returning();
    return created;
  }

  async updateExperiment(id: string, updates: Partial<InsertExperiment>): Promise<Experiment | undefined> {
    const updateData: Record<string, unknown> = { ...updates };
    
    if (updates.status === "running" && !updates.startedAt) {
      updateData.startedAt = new Date();
    }
    if (updates.status === "completed" && !updates.endedAt) {
      updateData.endedAt = new Date();
    }
    
    const [updated] = await db.update(experiments).set(updateData as Partial<Experiment>).where(eq(experiments.id, id)).returning();
    return updated;
  }

  async deleteExperiment(id: string): Promise<void> {
    await db.delete(experiments).where(eq(experiments.id, id));
  }

  async getVariants(experimentId: string): Promise<Variant[]> {
    return await db.select().from(variants).where(eq(variants.experimentId, experimentId));
  }

  async createVariant(variant: InsertVariant): Promise<Variant> {
    const [created] = await db.insert(variants).values(variant).returning();
    return created;
  }

  async updateVariant(id: string, updates: Partial<InsertVariant>): Promise<Variant | undefined> {
    const [updated] = await db.update(variants).set(updates).where(eq(variants.id, id)).returning();
    return updated;
  }

  async trackEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [created] = await db.insert(analyticsEvents).values(event).returning();
    
    if (event.storeId) {
      if (event.eventType === "page_view") {
        await db.update(stores)
          .set({ totalVisits: sql`${stores.totalVisits} + 1` })
          .where(eq(stores.id, event.storeId));
      } else if (event.eventType === "purchase") {
        await db.update(stores)
          .set({
            totalConversions: sql`${stores.totalConversions} + 1`,
            totalRevenue: sql`${stores.totalRevenue} + ${event.revenue || 0}`,
          })
          .where(eq(stores.id, event.storeId));
      }
    }
    
    if (event.variantId) {
      if (event.eventType === "page_view") {
        await db.update(variants)
          .set({ visits: sql`${variants.visits} + 1` })
          .where(eq(variants.id, event.variantId));
      } else if (event.eventType === "purchase") {
        await db.update(variants)
          .set({
            conversions: sql`${variants.conversions} + 1`,
            revenue: sql`${variants.revenue} + ${event.revenue || 0}`,
          })
          .where(eq(variants.id, event.variantId));
      }
    }
    
    return created;
  }

  async getAnalytics(storeId: string, timeRange?: string): Promise<AnalyticsEvent[]> {
    const cutoffDate = this.getTimeRangeCutoff(timeRange);
    
    const conditions = [];
    if (storeId && storeId !== "all") {
      conditions.push(eq(analyticsEvents.storeId, storeId));
    }
    if (cutoffDate) {
      conditions.push(gte(analyticsEvents.createdAt, cutoffDate));
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const query = whereClause 
      ? db.select().from(analyticsEvents).where(whereClause)
      : db.select().from(analyticsEvents);
    
    return await query.orderBy(desc(analyticsEvents.createdAt));
  }
  
  private getTimeRangeCutoff(timeRange?: string): Date | null {
    if (!timeRange) return null;
    
    const now = new Date();
    switch (timeRange) {
      case "24h":
        return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case "7d":
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case "30d":
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case "90d":
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      default:
        return null;
    }
  }

  async getDashboardStats() {
    const allStores = await db.select().from(stores);
    const runningExperiments = await db.select()
      .from(experiments)
      .where(eq(experiments.status, "running"));
    
    const totalVisits = allStores.reduce((sum, s) => sum + (s.totalVisits || 0), 0);
    const totalConversions = allStores.reduce((sum, s) => sum + (s.totalConversions || 0), 0);
    const totalRevenue = allStores.reduce((sum, s) => sum + (s.totalRevenue || 0), 0);
    
    return {
      totalStores: allStores.length,
      activeExperiments: runningExperiments.length,
      totalVisits,
      totalConversions,
      totalRevenue,
      conversionRate: totalVisits > 0 ? (totalConversions / totalVisits) * 100 : 0,
    };
  }

  async getAnalyticsSummary(storeId?: string, timeRange?: string) {
    const cutoffDate = this.getTimeRangeCutoff(timeRange);
    
    const conditions = [];
    if (storeId && storeId !== "all") {
      conditions.push(eq(analyticsEvents.storeId, storeId));
    }
    if (cutoffDate) {
      conditions.push(gte(analyticsEvents.createdAt, cutoffDate));
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const events = whereClause 
      ? await db.select().from(analyticsEvents).where(whereClause)
      : await db.select().from(analyticsEvents);
    
    const visitEvents = events.filter(e => e.eventType === "visit" || e.eventType === "page_view");
    const conversionEvents = events.filter(e => e.eventType === "conversion" || e.eventType === "purchase");
    
    const totalVisits = visitEvents.length;
    const totalConversions = conversionEvents.length;
    const totalRevenue = conversionEvents.reduce((sum, e) => sum + Number(e.revenue || 0), 0);
    
    if (totalVisits === 0 && totalConversions === 0) {
      let storeFilter: Store[];
      if (storeId && storeId !== "all") {
        const store = await this.getStore(storeId);
        storeFilter = store ? [store] : [];
      } else {
        storeFilter = await this.getStores();
      }
      
      const aggVisits = storeFilter.reduce((sum, s) => sum + (s.totalVisits || 0), 0);
      const aggConversions = storeFilter.reduce((sum, s) => sum + (s.totalConversions || 0), 0);
      const aggRevenue = storeFilter.reduce((sum, s) => sum + Number(s.totalRevenue || 0), 0);
      
      return {
        totalVisits: aggVisits,
        totalConversions: aggConversions,
        totalRevenue: aggRevenue,
        conversionRate: aggVisits > 0 ? (aggConversions / aggVisits) * 100 : 0,
        averageOrderValue: aggConversions > 0 ? aggRevenue / aggConversions : 0,
      };
    }
    
    return {
      totalVisits,
      totalConversions,
      totalRevenue,
      conversionRate: totalVisits > 0 ? (totalConversions / totalVisits) * 100 : 0,
      averageOrderValue: totalConversions > 0 ? totalRevenue / totalConversions : 0,
    };
  }
  async getSupplierProducts(category?: string, search?: string): Promise<SupplierProduct[]> {
    const conditions = [eq(supplierProducts.isAvailable, true)];
    if (category && category !== "all") {
      conditions.push(eq(supplierProducts.category, category));
    }
    let results = await db.select().from(supplierProducts).where(and(...conditions)).orderBy(desc(supplierProducts.rating));
    if (search) {
      const lower = search.toLowerCase();
      results = results.filter(p =>
        p.name.toLowerCase().includes(lower) ||
        (p.description && p.description.toLowerCase().includes(lower)) ||
        (p.tags && (p.tags as string[]).some(t => t.toLowerCase().includes(lower)))
      );
    }
    return results;
  }

  async getSupplierProduct(id: string): Promise<SupplierProduct | undefined> {
    const [product] = await db.select().from(supplierProducts).where(eq(supplierProducts.id, id));
    return product;
  }

  async getOrders(storeId?: string): Promise<Order[]> {
    if (storeId && storeId !== "all") {
      return await db.select().from(orders).where(eq(orders.storeId, storeId)).orderBy(desc(orders.createdAt));
    }
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByStripeSession(sessionId: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.stripeSessionId, sessionId));
    return order;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(order as any).returning();
    return created;
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set({ ...updates, updatedAt: new Date() } as any).where(eq(orders.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
