import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { analyzeProductImage, generateVariantContent } from "./openai";
import { 
  calculateStatisticalSignificance, 
  selectVariantForVisitor, 
  calculateOptimalTrafficDistribution 
} from "./ab-testing";
import { insertStoreSchema, insertProductSchema, insertExperimentSchema, insertVariantSchema } from "@shared/schema";
import { z } from "zod";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { uploadFileToPublicStorage } from "./imageStorage";
import { generateAdditionalImages } from "./imageGeneration";
import { registerObjectStorageRoutes, ObjectStorageService, objectStorageClient } from "./replit_integrations/object_storage";

const upload = multer({ storage: multer.memoryStorage() });

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    + "-" + Math.random().toString(36).substring(2, 8);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  registerObjectStorageRoutes(app);

  const objectStorageService = new ObjectStorageService();

  app.get("/api/images/:fileName", async (req: Request, res: Response) => {
    try {
      const fileName = req.params.fileName;
      const file = await objectStorageService.searchPublicObject(`products/${fileName}`);
      if (!file) {
        return res.status(404).json({ error: "Image not found" });
      }
      await objectStorageService.downloadObject(file, res, 86400);
    } catch (error) {
      console.error("Error serving image:", error);
      res.status(500).json({ error: "Failed to serve image" });
    }
  });

  app.get("/api/dashboard/stats", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/stores", async (req: Request, res: Response) => {
    try {
      const stores = await storage.getStores();
      res.json(stores);
    } catch (error) {
      console.error("Error fetching stores:", error);
      res.status(500).json({ message: "Failed to fetch stores" });
    }
  });

  app.get("/api/stores/:id", async (req: Request, res: Response) => {
    try {
      const store = await storage.getStore(req.params.id);
      if (!store) {
        return res.status(404).json({ message: "Store not found" });
      }
      const products = await storage.getProducts(store.id);
      res.json({ ...store, products });
    } catch (error) {
      console.error("Error fetching store:", error);
      res.status(500).json({ message: "Failed to fetch store" });
    }
  });

  app.post("/api/stores", upload.single("image"), async (req: Request, res: Response) => {
    try {
      const { brand, product, price, cost } = req.body;
      const brandData = JSON.parse(brand);
      const productData = JSON.parse(product);
      const imageFile = req.file;

      let imageUrl: string | undefined;
      if (imageFile) {
        try {
          imageUrl = await uploadFileToPublicStorage(
            imageFile.buffer,
            imageFile.originalname || "product.jpg",
            imageFile.mimetype
          );
          console.log("Uploaded product image to storage:", imageUrl);
        } catch (uploadErr) {
          console.error("Failed to upload to storage, using base64 fallback:", uploadErr);
          imageUrl = `data:${imageFile.mimetype};base64,${imageFile.buffer.toString("base64")}`;
        }
      }

      const slug = generateSlug(brandData.name);

      const store = await storage.createStore({
        slug,
        name: brandData.name,
        brandStory: brandData.brandStory,
        tagline: brandData.tagline,
        theme: brandData.theme,
        primaryColor: brandData.primaryColor,
        secondaryColor: brandData.secondaryColor,
        isActive: true,
      });

      const createdProduct = await storage.createProduct({
        storeId: store.id,
        name: productData.name,
        description: productData.description,
        price: parseFloat(price),
        cost: cost ? parseFloat(cost) : undefined,
        imageUrl,
        features: productData.features,
        faqs: productData.faqs,
        category: productData.category,
        isActive: true,
      });

      generateAdditionalImages(createdProduct.id, productData.name, productData.description || "", productData.category || "", imageFile?.buffer)
        .catch(err => console.error("Background image generation failed:", err));

      res.json(store);
    } catch (error) {
      console.error("Error creating store:", error);
      res.status(500).json({ message: "Failed to create store" });
    }
  });

  app.patch("/api/stores/:id", async (req: Request, res: Response) => {
    try {
      const store = await storage.updateStore(req.params.id, req.body);
      if (!store) {
        return res.status(404).json({ message: "Store not found" });
      }
      res.json(store);
    } catch (error) {
      console.error("Error updating store:", error);
      res.status(500).json({ message: "Failed to update store" });
    }
  });

  app.delete("/api/stores/:id", async (req: Request, res: Response) => {
    try {
      await storage.deleteStore(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting store:", error);
      res.status(500).json({ message: "Failed to delete store" });
    }
  });

  app.post("/api/generate", upload.single("image"), async (req: Request, res: Response) => {
    try {
      const imageFile = req.file;
      if (!imageFile) {
        return res.status(400).json({ message: "No image provided" });
      }

      const imageBase64 = imageFile.buffer.toString("base64");
      const result = await analyzeProductImage(imageBase64);
      
      res.json(result);
    } catch (error) {
      console.error("Error generating content:", error);
      res.status(500).json({ message: "Failed to generate content" });
    }
  });

  app.get("/api/storefront/:slug", async (req: Request, res: Response) => {
    try {
      const store = await storage.getStoreBySlug(req.params.slug);
      if (!store || !store.isActive) {
        return res.status(404).json({ message: "Store not found" });
      }
      res.json(store);
    } catch (error) {
      console.error("Error fetching storefront:", error);
      res.status(500).json({ message: "Failed to fetch storefront" });
    }
  });

  app.get("/api/products/:storeId", async (req: Request, res: Response) => {
    try {
      const products = await storage.getProducts(req.params.storeId);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.post("/api/products", async (req: Request, res: Response) => {
    try {
      const validated = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validated);
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.patch("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const product = await storage.updateProduct(req.params.id, req.body);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req: Request, res: Response) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  app.get("/api/experiments", async (req: Request, res: Response) => {
    try {
      const storeId = req.query.storeId as string | undefined;
      const status = req.query.status as string | undefined;
      
      let experiments = await storage.getExperiments(storeId);
      
      if (status) {
        experiments = experiments.filter(e => e.status === status);
      }
      
      res.json(experiments);
    } catch (error) {
      console.error("Error fetching experiments:", error);
      res.status(500).json({ message: "Failed to fetch experiments" });
    }
  });

  app.get("/api/experiments/:id", async (req: Request, res: Response) => {
    try {
      const experiment = await storage.getExperiment(req.params.id);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }
      res.json(experiment);
    } catch (error) {
      console.error("Error fetching experiment:", error);
      res.status(500).json({ message: "Failed to fetch experiment" });
    }
  });

  app.post("/api/experiments", async (req: Request, res: Response) => {
    try {
      const { name, description, storeId, variantType, variants: variantData } = req.body;

      const experiment = await storage.createExperiment({
        name,
        description,
        storeId,
        variantType,
        status: "draft",
      });

      for (const v of variantData) {
        await storage.createVariant({
          experimentId: experiment.id,
          name: v.name,
          content: v.content,
          trafficPercentage: v.trafficPercentage,
          isControl: v.isControl,
        });
      }

      const fullExperiment = await storage.getExperiment(experiment.id);
      res.json(fullExperiment);
    } catch (error) {
      console.error("Error creating experiment:", error);
      res.status(500).json({ message: "Failed to create experiment" });
    }
  });

  app.patch("/api/experiments/:id", async (req: Request, res: Response) => {
    try {
      const experiment = await storage.updateExperiment(req.params.id, req.body);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }
      res.json(experiment);
    } catch (error) {
      console.error("Error updating experiment:", error);
      res.status(500).json({ message: "Failed to update experiment" });
    }
  });

  app.post("/api/experiments/:id/declare-winner", async (req: Request, res: Response) => {
    try {
      const { winnerId } = req.body;
      const experiment = await storage.updateExperiment(req.params.id, {
        status: "completed",
        winnerId,
      });
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }
      res.json(experiment);
    } catch (error) {
      console.error("Error declaring winner:", error);
      res.status(500).json({ message: "Failed to declare winner" });
    }
  });

  app.delete("/api/experiments/:id", async (req: Request, res: Response) => {
    try {
      await storage.deleteExperiment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting experiment:", error);
      res.status(500).json({ message: "Failed to delete experiment" });
    }
  });

  app.patch("/api/variants/:id", async (req: Request, res: Response) => {
    try {
      const variant = await storage.updateVariant(req.params.id, req.body);
      if (!variant) {
        return res.status(404).json({ message: "Variant not found" });
      }
      res.json(variant);
    } catch (error) {
      console.error("Error updating variant:", error);
      res.status(500).json({ message: "Failed to update variant" });
    }
  });

  app.post("/api/analytics/track", async (req: Request, res: Response) => {
    try {
      const { storeId, variantId, eventType, sessionId, revenue, metadata } = req.body;
      
      const event = await storage.trackEvent({
        storeId,
        variantId,
        eventType,
        sessionId,
        revenue,
        metadata,
      });
      
      res.json(event);
    } catch (error) {
      console.error("Error tracking event:", error);
      res.status(500).json({ message: "Failed to track event" });
    }
  });

  app.get("/api/analytics/summary", async (req: Request, res: Response) => {
    try {
      const storeId = req.query.storeId as string | undefined;
      const timeRange = req.query.timeRange as string | undefined;
      
      const summary = await storage.getAnalyticsSummary(storeId, timeRange);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching analytics summary:", error);
      res.status(500).json({ message: "Failed to fetch analytics summary" });
    }
  });

  app.get("/api/analytics/:storeId", async (req: Request, res: Response) => {
    try {
      const events = await storage.getAnalytics(req.params.storeId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get("/api/experiments/:id/significance", async (req: Request, res: Response) => {
    try {
      const experiment = await storage.getExperiment(req.params.id);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }
      
      const significance = calculateStatisticalSignificance(experiment);
      res.json(significance);
    } catch (error) {
      console.error("Error calculating significance:", error);
      res.status(500).json({ message: "Failed to calculate significance" });
    }
  });

  app.get("/api/experiments/:id/assign-variant", async (req: Request, res: Response) => {
    try {
      const sessionId = req.query.sessionId as string;
      if (!sessionId) {
        return res.status(400).json({ message: "Session ID required" });
      }

      const experiment = await storage.getExperiment(req.params.id);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }

      const variant = selectVariantForVisitor(experiment, sessionId);
      res.json({ variant });
    } catch (error) {
      console.error("Error assigning variant:", error);
      res.status(500).json({ message: "Failed to assign variant" });
    }
  });

  app.get("/api/experiments/:id/optimal-traffic", async (req: Request, res: Response) => {
    try {
      const experiment = await storage.getExperiment(req.params.id);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }

      const optimalDistribution = calculateOptimalTrafficDistribution(experiment.variants);
      res.json(optimalDistribution);
    } catch (error) {
      console.error("Error calculating optimal traffic:", error);
      res.status(500).json({ message: "Failed to calculate optimal traffic" });
    }
  });

  app.post("/api/experiments/:id/auto-optimize", async (req: Request, res: Response) => {
    try {
      const experiment = await storage.getExperiment(req.params.id);
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }

      const optimalDistribution = calculateOptimalTrafficDistribution(experiment.variants);
      
      for (const dist of optimalDistribution) {
        await storage.updateVariant(dist.variantId, {
          trafficPercentage: dist.suggestedPercentage,
        });
      }

      const significance = calculateStatisticalSignificance(experiment);
      
      if (significance.isSignificant && significance.winner) {
        await storage.updateExperiment(experiment.id, {
          status: "completed",
          winnerId: significance.winner.id,
        });
      }

      const updatedExperiment = await storage.getExperiment(experiment.id);
      res.json({
        experiment: updatedExperiment,
        significance,
        newDistribution: optimalDistribution,
      });
    } catch (error) {
      console.error("Error auto-optimizing:", error);
      res.status(500).json({ message: "Failed to auto-optimize" });
    }
  });

  app.get("/api/stripe/publishable-key", async (req: Request, res: Response) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting Stripe publishable key:", error);
      res.status(500).json({ message: "Failed to get Stripe configuration" });
    }
  });

  app.post("/api/checkout", async (req: Request, res: Response) => {
    try {
      const { productId, quantity = 1 } = req.body;
      
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const stripe = await getUncachableStripeClient();
      
      let stripePriceId = product.stripePriceId;
      
      if (!stripePriceId) {
        let stripeProductId = product.stripeProductId;
        
        if (!stripeProductId) {
          const isValidImageUrl = product.imageUrl && 
            product.imageUrl.startsWith('http') && 
            product.imageUrl.length < 2048;
          
          const stripeProduct = await stripe.products.create({
            name: product.name,
            description: product.description || undefined,
            images: isValidImageUrl ? [product.imageUrl] : undefined,
            metadata: {
              internalProductId: product.id,
              storeId: product.storeId,
            },
          });
          stripeProductId = stripeProduct.id;
        }
        
        const stripePrice = await stripe.prices.create({
          product: stripeProductId,
          unit_amount: Math.round(product.price * 100),
          currency: 'usd',
        });
        stripePriceId = stripePrice.id;
        
        await storage.updateProduct(product.id, {
          stripeProductId,
          stripePriceId,
        });
      }

      const store = await storage.getStore(product.storeId);
      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: stripePriceId,
            quantity,
          },
        ],
        mode: 'payment',
        shipping_address_collection: {
          allowed_countries: ['US', 'CA', 'GB', 'AU', 'DE', 'FR', 'IT', 'ES', 'NL', 'JP'],
        },
        success_url: `${baseUrl}/s/${store?.slug}?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/s/${store?.slug}?canceled=true`,
        metadata: {
          productId: product.id,
          storeId: product.storeId,
        },
      });

      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      await storage.createOrder({
        orderNumber,
        storeId: product.storeId,
        productId: product.id,
        supplierProductId: product.supplierProductId || undefined,
        quantity,
        stripeSessionId: session.id,
        orderStatus: "pending",
        fulfillmentStatus: "unfulfilled",
        totalAmount: product.price * quantity,
        costAmount: product.cost ? product.cost * quantity : undefined,
        profit: product.cost ? (product.price - product.cost) * quantity : undefined,
      });

      res.json({ url: session.url, sessionId: session.id });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.get("/api/checkout/session/:sessionId", async (req: Request, res: Response) => {
    try {
      const stripe = await getUncachableStripeClient();
      const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
      
      res.json({
        status: session.status,
        paymentStatus: session.payment_status,
        customerEmail: session.customer_details?.email,
        amountTotal: session.amount_total,
      });
    } catch (error) {
      console.error("Error retrieving checkout session:", error);
      res.status(500).json({ message: "Failed to retrieve checkout session" });
    }
  });

  app.get("/api/catalog", async (req: Request, res: Response) => {
    try {
      const category = req.query.category as string | undefined;
      const search = req.query.search as string | undefined;
      const products = await storage.getSupplierProducts(category, search);
      res.json(products);
    } catch (error) {
      console.error("Error fetching catalog:", error);
      res.status(500).json({ message: "Failed to fetch catalog" });
    }
  });

  app.get("/api/catalog/categories", async (req: Request, res: Response) => {
    try {
      const allProducts = await storage.getSupplierProducts();
      const categories = [...new Set(allProducts.map(p => p.category).filter(Boolean))].sort();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/catalog/:id", async (req: Request, res: Response) => {
    try {
      const product = await storage.getSupplierProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Supplier product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching supplier product:", error);
      res.status(500).json({ message: "Failed to fetch supplier product" });
    }
  });

  app.post("/api/catalog/import", async (req: Request, res: Response) => {
    try {
      const importSchema = z.object({
        supplierProductId: z.string().min(1),
        storeId: z.number().int().positive(),
        retailPrice: z.number().positive().optional(),
        generateBrand: z.boolean().optional(),
      });
      const parsed = importSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request data", errors: parsed.error.flatten() });
      }
      const { supplierProductId, storeId, retailPrice, generateBrand } = parsed.data;

      const supplierProduct = await storage.getSupplierProduct(supplierProductId);
      if (!supplierProduct) {
        return res.status(404).json({ message: "Supplier product not found" });
      }

      const store = await storage.getStore(storeId);
      if (!store) {
        return res.status(404).json({ message: "Store not found" });
      }

      const price = retailPrice || supplierProduct.suggestedRetailPrice;

      const product = await storage.createProduct({
        storeId,
        name: supplierProduct.name,
        description: supplierProduct.description,
        price,
        cost: supplierProduct.cost,
        imageUrl: supplierProduct.imageUrl,
        additionalImages: supplierProduct.additionalImages as string[],
        features: supplierProduct.features as string[],
        faqs: [],
        category: supplierProduct.category,
        supplierProductId: supplierProduct.id,
        isActive: true,
      });

      res.json(product);
    } catch (error) {
      console.error("Error importing product:", error);
      res.status(500).json({ message: "Failed to import product" });
    }
  });

  app.post("/api/catalog/import-with-store", async (req: Request, res: Response) => {
    try {
      const importWithStoreSchema = z.object({
        supplierProductId: z.string().min(1),
        retailPrice: z.number().positive().optional(),
        storeName: z.string().optional(),
        theme: z.enum(["minimalist", "luxury", "playful"]).optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
      });
      const parsed = importWithStoreSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request data", errors: parsed.error.flatten() });
      }
      const { supplierProductId, retailPrice, storeName, theme, primaryColor, secondaryColor } = parsed.data;

      const supplierProduct = await storage.getSupplierProduct(supplierProductId);
      if (!supplierProduct) {
        return res.status(404).json({ message: "Supplier product not found" });
      }

      const brandData = {
        brand: {
          name: storeName || supplierProduct.name.split(" ").slice(0, 2).join(" ") + " Co.",
          tagline: `Premium ${supplierProduct.category || "Products"}`,
          brandStory: `Discover our curated collection featuring the finest ${supplierProduct.category?.toLowerCase() || "products"}.`,
          theme: theme || "minimalist",
          primaryColor: primaryColor || "#3B82F6",
          secondaryColor: secondaryColor || "#1E40AF",
        },
        product: {
          name: supplierProduct.name,
          description: supplierProduct.description || "",
          features: supplierProduct.features || [],
          faqs: [] as { question: string; answer: string }[],
          category: supplierProduct.category || "",
        },
      };

      const brand = brandData.brand;
      const productInfo = brandData.product;

      const slug = (brand.name || "store")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        + "-" + Math.random().toString(36).substring(2, 8);

      const store = await storage.createStore({
        slug,
        name: brand.name,
        brandStory: brand.brandStory,
        tagline: brand.tagline,
        theme: (brand.theme as any) || "minimalist",
        primaryColor: brand.primaryColor,
        secondaryColor: brand.secondaryColor,
        isActive: true,
      });

      const price = retailPrice || supplierProduct.suggestedRetailPrice;

      await storage.createProduct({
        storeId: store.id,
        name: productInfo.name || supplierProduct.name,
        description: productInfo.description || supplierProduct.description,
        price,
        cost: supplierProduct.cost,
        imageUrl: supplierProduct.imageUrl,
        additionalImages: supplierProduct.additionalImages as string[],
        features: (productInfo.features || supplierProduct.features) as string[],
        faqs: productInfo.faqs || [],
        category: supplierProduct.category,
        supplierProductId: supplierProduct.id,
        isActive: true,
      });

      const storeWithProducts = await storage.getStoreBySlug(slug);
      res.json(storeWithProducts);
    } catch (error) {
      console.error("Error importing with store:", error);
      res.status(500).json({ message: "Failed to import product with store" });
    }
  });

  app.get("/api/orders", async (req: Request, res: Response) => {
    try {
      const storeId = req.query.storeId as string | undefined;
      const allOrders = await storage.getOrders(storeId);
      res.json(allOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", async (req: Request, res: Response) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.patch("/api/orders/:id", async (req: Request, res: Response) => {
    try {
      const orderUpdateSchema = z.object({
        orderStatus: z.enum(["pending", "paid", "shipped", "delivered", "cancelled", "refunded"]).optional(),
        fulfillmentStatus: z.enum(["unfulfilled", "shipped", "delivered"]).optional(),
        trackingNumber: z.string().optional(),
        shippingCarrier: z.string().optional(),
        customerEmail: z.string().email().optional(),
        customerName: z.string().optional(),
      });
      const parsed = orderUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid update data", errors: parsed.error.flatten() });
      }
      const order = await storage.updateOrder(req.params.id, parsed.data);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error updating order:", error);
      res.status(500).json({ message: "Failed to update order" });
    }
  });

  app.post("/api/orders/:id/fulfill", async (req: Request, res: Response) => {
    try {
      const fulfillSchema = z.object({
        trackingNumber: z.string().min(1, "Tracking number is required"),
        shippingCarrier: z.string().min(1, "Shipping carrier is required"),
      });
      const parsed = fulfillSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid fulfillment data", errors: parsed.error.flatten() });
      }
      const { trackingNumber, shippingCarrier } = parsed.data;
      const order = await storage.updateOrder(req.params.id, {
        fulfillmentStatus: "shipped",
        orderStatus: "shipped",
        trackingNumber,
        shippingCarrier,
      });
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fulfilling order:", error);
      res.status(500).json({ message: "Failed to fulfill order" });
    }
  });

  return httpServer;
}
