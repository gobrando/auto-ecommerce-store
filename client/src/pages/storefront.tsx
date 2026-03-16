import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  ShoppingCart,
  Check,
  Star,
  Truck,
  RotateCcw,
  Shield,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Zap,
  Heart,
  Award,
  Clock,
  Package,
  CreditCard,
  Lock,
  ArrowRight,
  Play,
  Quote,
  Timer,
  Flame,
  Gift,
} from "lucide-react";
import type { StoreWithProducts, Product } from "@shared/schema";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const trustBadges = [
  { icon: Truck, label: "Free Shipping", description: "On all orders" },
  { icon: RotateCcw, label: "30-Day Returns", description: "No questions asked" },
  { icon: Shield, label: "Secure Checkout", description: "SSL encrypted" },
  { icon: Award, label: "Quality Guaranteed", description: "Premium materials" },
];

const socialProof = [
  { name: "Sarah M.", rating: 5, text: "Absolutely love this! Exceeded all my expectations. Will definitely buy again." },
  { name: "James K.", rating: 5, text: "The quality is unmatched. This is exactly what I was looking for." },
  { name: "Emily R.", rating: 5, text: "Fast shipping and beautiful packaging. Feels truly premium." },
];

function StorefrontSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="h-16 border-b">
        <Skeleton className="h-full w-full" />
      </div>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SuccessModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl"
      >
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Order Confirmed!</h2>
        <p className="text-muted-foreground mb-6">
          Thank you for your purchase. You'll receive a confirmation email shortly.
        </p>
        <Button onClick={onClose} className="w-full" data-testid="button-close-success">
          Continue Shopping
        </Button>
      </motion.div>
    </div>
  );
}

function CountdownTimer({ endTime }: { endTime: Date }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = endTime.getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        return;
      }

      setTimeLeft({
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  return (
    <div className="flex items-center gap-2 text-sm">
      <Timer className="w-4 h-4" />
      <span className="font-mono font-bold">
        {String(timeLeft.hours).padStart(2, '0')}:
        {String(timeLeft.minutes).padStart(2, '0')}:
        {String(timeLeft.seconds).padStart(2, '0')}
      </span>
    </div>
  );
}

function ProductImageGallery({ product, primaryColor }: { product: Product; primaryColor: string }) {
  const [currentImage, setCurrentImage] = useState(0);
  const images = [
    product.imageUrl,
    ...(product.additionalImages || []),
  ].filter(Boolean) as string[];

  if (images.length === 0) {
    return (
      <div className="aspect-square rounded-2xl bg-muted flex items-center justify-center">
        <Package className="w-20 h-20 text-muted-foreground/30" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <motion.div 
        className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 relative group"
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImage}
            src={images[currentImage]}
            alt={product.name}
            className="w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            data-testid="product-main-image"
          />
        </AnimatePresence>
        
        {images.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImage(i => (i === 0 ? images.length - 1 : i - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              data-testid="button-prev-image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentImage(i => (i === images.length - 1 ? 0 : i + 1))}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              data-testid="button-next-image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <Badge className="bg-red-500 text-white border-0">
            <Flame className="w-3 h-3 mr-1" />
            Limited Stock
          </Badge>
        </div>
      </motion.div>
      
      {images.length > 1 && (
        <div className="flex gap-3 justify-center">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                currentImage === index
                  ? "border-primary ring-2 ring-primary/20 scale-105"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
              style={currentImage === index ? { borderColor: primaryColor } : {}}
              data-testid={`thumbnail-${index}`}
            >
              <img
                src={img}
                alt={`${product.name} ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LuxuryImageGallery({ product }: { product: Product }) {
  const [currentImage, setCurrentImage] = useState(0);
  const images = [
    product.imageUrl,
    ...(product.additionalImages || []),
  ].filter(Boolean) as string[];

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-gray-900 flex items-center justify-center">
        <Package className="w-20 h-20 text-gray-700" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="aspect-square rounded-sm overflow-hidden relative group">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 via-transparent to-amber-900/10 z-10 pointer-events-none" />
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImage}
            src={images[currentImage]}
            alt={product.name}
            className="w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            data-testid="product-main-image"
          />
        </AnimatePresence>
        {images.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImage(i => (i === 0 ? images.length - 1 : i - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 text-amber-400/80 hover:text-amber-300"
              data-testid="button-prev-image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => setCurrentImage(i => (i === images.length - 1 ? 0 : i + 1))}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 text-amber-400/80 hover:text-amber-300"
              data-testid="button-next-image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
        <div className="absolute bottom-6 left-6 z-20">
          <Badge className="bg-amber-500/90 text-black border-0 font-serif tracking-wider">
            EXCLUSIVE
          </Badge>
        </div>
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 justify-center">
          {images.map((img, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              className={`w-16 h-16 rounded-sm overflow-hidden border transition-all ${
                currentImage === index
                  ? "border-amber-500 ring-1 ring-amber-500/30"
                  : "border-amber-900/30 opacity-50 hover:opacity-80"
              }`}
              data-testid={`thumbnail-${index}`}
            >
              <img src={img} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PlayfulImageGallery({ product, primaryColor }: { product: Product; primaryColor: string }) {
  const [currentImage, setCurrentImage] = useState(0);
  const images = [
    product.imageUrl,
    ...(product.additionalImages || []),
  ].filter(Boolean) as string[];

  if (images.length === 0) {
    return (
      <div className="aspect-square rounded-[2rem] bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <Package className="w-20 h-20 text-gray-300" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <motion.div
        className="aspect-square rounded-[2rem] overflow-hidden bg-white dark:bg-gray-800 shadow-2xl relative group"
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImage}
            src={images[currentImage]}
            alt={product.name}
            className="w-full h-full object-cover"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            data-testid="product-main-image"
          />
        </AnimatePresence>
        {images.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImage(i => (i === 0 ? images.length - 1 : i - 1))}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-gray-900/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              data-testid="button-prev-image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentImage(i => (i === images.length - 1 ? 0 : i + 1))}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-gray-900/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              data-testid="button-next-image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
        <motion.div
          className="absolute top-4 right-4 z-10"
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Badge
            className="text-white border-0 px-4 py-2 text-sm font-bold shadow-lg"
            style={{ backgroundColor: primaryColor }}
          >
            <Heart className="w-4 h-4 mr-1 fill-current" />
            Fan Favorite!
          </Badge>
        </motion.div>
      </motion.div>
      {images.length > 1 && (
        <div className="flex gap-3 justify-center">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                currentImage === index ? "scale-125" : "bg-gray-300 dark:bg-gray-600 hover:bg-gray-400"
              }`}
              style={currentImage === index ? { backgroundColor: primaryColor } : {}}
              data-testid={`thumbnail-${index}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewCard({ review, primaryColor }: { review: typeof socialProof[0]; primaryColor: string }) {
  return (
    <Card className="p-6 hover-elevate">
      <div className="flex items-center gap-1 mb-3">
        {[...Array(review.rating)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
        ))}
      </div>
      <p className="text-sm text-muted-foreground mb-4 italic">"{review.text}"</p>
      <div className="flex items-center gap-2">
        <div 
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
          style={{ backgroundColor: primaryColor }}
        >
          {review.name[0]}
        </div>
        <span className="text-sm font-medium">{review.name}</span>
        <Badge variant="secondary" className="ml-auto text-xs">Verified</Badge>
      </div>
    </Card>
  );
}

function MinimalistTheme({ store, product }: { store: StoreWithProducts; product: Product }) {
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      setShowSuccess(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const trackMutation = useMutation({
    mutationFn: async (eventType: string) => {
      return apiRequest("POST", "/api/analytics/track", {
        storeId: store.id,
        eventType,
        metadata: { productId: product.id },
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/checkout", {
        productId: product.id,
        quantity,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        trackMutation.mutate("checkout_start");
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({
        title: "Checkout Error",
        description: "Unable to start checkout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = () => {
    trackMutation.mutate("add_to_cart");
    toast({
      title: "Added to Cart",
      description: `${product.name} x${quantity} added to your cart.`,
    });
  };

  const handleBuyNow = () => {
    checkoutMutation.mutate();
  };

  const saleEndTime = new Date(Date.now() + 4 * 60 * 60 * 1000);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      {showSuccess && <SuccessModal onClose={() => setShowSuccess(false)} />}
      
      <div 
        className="py-2 text-center text-sm font-medium"
        style={{ backgroundColor: store.primaryColor, color: 'white' }}
      >
        <div className="flex items-center justify-center gap-4">
          <span className="flex items-center gap-1">
            <Gift className="w-4 h-4" />
            Free shipping on all orders
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:flex items-center gap-2">
            Sale ends in: <CountdownTimer endTime={saleEndTime} />
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 h-16 border-b bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center shadow-lg"
            style={{ background: `linear-gradient(135deg, ${store.primaryColor}, ${store.secondaryColor || store.primaryColor})` }}
          >
            <span className="text-white font-bold text-lg">{store.name[0]}</span>
          </div>
          <div>
            <span className="font-bold text-lg">{store.name}</span>
            {store.tagline && (
              <p className="text-xs text-muted-foreground hidden sm:block">{store.tagline}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="relative"
            style={{ borderColor: store.primaryColor, color: store.primaryColor }}
            data-testid="button-cart"
          >
            <ShoppingCart className="h-5 w-5" />
            <span 
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center"
              style={{ backgroundColor: store.primaryColor }}
            >
              {quantity}
            </span>
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
          <ProductImageGallery product={product} primaryColor={store.primaryColor || "#3B82F6"} />

          <div className="space-y-6 lg:space-y-8">
            <div>
              {product.category && (
                <Badge 
                  variant="secondary" 
                  className="mb-3"
                  style={{ backgroundColor: `${store.primaryColor}15`, color: store.primaryColor }}
                >
                  {product.category}
                </Badge>
              )}
              <h1 className="text-3xl lg:text-5xl font-bold tracking-tight mb-3" data-testid="product-title">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-5 w-5"
                      fill={i < 5 ? "#fbbf24" : "none"}
                      stroke="#fbbf24"
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">(2,847 reviews)</span>
                <Badge variant="secondary" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" />
                  Best Seller
                </Badge>
              </div>
            </div>

            <div className="flex items-baseline gap-4">
              <span
                className="text-4xl lg:text-5xl font-bold"
                style={{ color: store.primaryColor }}
                data-testid="product-price"
              >
                ${product.price.toFixed(2)}
              </span>
              <span className="text-xl text-muted-foreground line-through">
                ${(product.price * 1.3).toFixed(2)}
              </span>
              <Badge className="bg-green-500 text-white border-0">Save 23%</Badge>
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="product-description">
              {product.description}
            </p>

            {product.features && product.features.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-3">
                {product.features.map((feature, index) => (
                  <div 
                    key={index} 
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900"
                  >
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${store.primaryColor}20` }}
                    >
                      <Check className="h-4 w-4" style={{ color: store.primaryColor }} />
                    </div>
                    <span className="text-sm font-medium" data-testid={`feature-${index}`}>{feature}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <Flame className="w-5 h-5" />
                <span className="font-semibold">Only 12 left in stock - order soon!</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Quantity:</span>
                <div className="flex items-center border rounded-xl overflow-hidden">
                  <button
                    className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    data-testid="button-decrease-qty"
                  >
                    -
                  </button>
                  <span className="px-6 py-3 font-bold text-lg" data-testid="quantity-display">{quantity}</span>
                  <button
                    className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => setQuantity(quantity + 1)}
                    data-testid="button-increase-qty"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="flex-1 h-14 text-lg font-bold shadow-lg"
                  style={{ backgroundColor: store.primaryColor }}
                  onClick={handleBuyNow}
                  disabled={checkoutMutation.isPending}
                  data-testid="button-buy-now"
                >
                  {checkoutMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="w-5 h-5" />
                      </motion.div>
                      Processing...
                    </span>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Buy Now - ${(product.price * quantity).toFixed(2)}
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-14 px-8"
                  style={{ borderColor: store.primaryColor, color: store.primaryColor }}
                  onClick={handleAddToCart}
                  data-testid="button-add-to-cart"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t">
              {trustBadges.map((badge, index) => (
                <div key={index} className="flex flex-col items-center text-center p-3">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-2"
                    style={{ backgroundColor: `${store.primaryColor}10` }}
                  >
                    <badge.icon className="h-6 w-6" style={{ color: store.primaryColor }} />
                  </div>
                  <span className="text-xs font-semibold">{badge.label}</span>
                  <span className="text-xs text-muted-foreground">{badge.description}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-900">
              <Lock className="w-5 h-5 text-green-600" />
              <div>
                <span className="text-sm font-medium">Secure Checkout</span>
                <p className="text-xs text-muted-foreground">Your payment info is encrypted and secure</p>
              </div>
              <div className="ml-auto flex gap-2">
                <div className="w-10 h-6 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-xs font-bold">VISA</div>
                <div className="w-10 h-6 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-xs font-bold">MC</div>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-20 pt-16 border-t">
          <h2 className="text-2xl lg:text-3xl font-bold text-center mb-4">What Our Customers Say</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            Join thousands of satisfied customers who love our products
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {socialProof.map((review, index) => (
              <ReviewCard key={index} review={review} primaryColor={store.primaryColor || "#3B82F6"} />
            ))}
          </div>
        </section>

        {product.faqs && product.faqs.length > 0 && (
          <section className="mt-20 pt-16 border-t">
            <h2 className="text-2xl lg:text-3xl font-bold text-center mb-4">Frequently Asked Questions</h2>
            <p className="text-muted-foreground text-center mb-12">
              Everything you need to know about our product
            </p>
            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="space-y-3">
                {product.faqs.map((faq, index) => (
                  <AccordionItem 
                    key={index} 
                    value={`faq-${index}`}
                    className="border rounded-xl px-6 data-[state=open]:shadow-lg transition-shadow"
                  >
                    <AccordionTrigger className="text-left hover:no-underline" data-testid={`faq-trigger-${index}`}>
                      <span className="font-semibold">{faq.question}</span>
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground" data-testid={`faq-content-${index}`}>
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>
        )}

        {store.brandStory && (
          <section className="mt-20 pt-16 border-t">
            <div className="max-w-4xl mx-auto text-center">
              <Quote className="w-12 h-12 mx-auto mb-6 text-muted-foreground/30" />
              <h2 className="text-2xl lg:text-3xl font-bold mb-6">Our Story</h2>
              <p className="text-lg text-muted-foreground leading-relaxed" data-testid="brand-story">
                {store.brandStory}
              </p>
            </div>
          </section>
        )}

        <section className="mt-20 p-8 lg:p-12 rounded-3xl text-white text-center" style={{ background: `linear-gradient(135deg, ${store.primaryColor}, ${store.secondaryColor || store.primaryColor})` }}>
          <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl lg:text-3xl font-bold mb-4">Ready to Transform Your Experience?</h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto">
            Join thousands of happy customers. Order now and get free shipping on your first purchase.
          </p>
          <Button 
            size="lg" 
            className="bg-white text-gray-900 hover:bg-gray-100 h-14 px-8 text-lg font-bold shadow-xl"
            onClick={handleBuyNow}
            disabled={checkoutMutation.isPending}
            data-testid="button-cta-buy"
          >
            Get Yours Now
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </section>
      </main>

      <footer className="border-t py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${store.primaryColor}, ${store.secondaryColor || store.primaryColor})` }}
              >
                <span className="text-white font-bold">{store.name[0]}</span>
              </div>
              <div>
                <span className="font-bold">{store.name}</span>
                {store.tagline && <p className="text-xs text-muted-foreground">{store.tagline}</p>}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} {store.name}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function LuxuryTheme({ store, product }: { store: StoreWithProducts; product: Product }) {
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      setShowSuccess(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const trackMutation = useMutation({
    mutationFn: async (eventType: string) => {
      return apiRequest("POST", "/api/analytics/track", {
        storeId: store.id,
        eventType,
        metadata: { productId: product.id },
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/checkout", {
        productId: product.id,
        quantity,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        trackMutation.mutate("checkout_start");
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({
        title: "Checkout Error",
        description: "Unable to start checkout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBuyNow = () => {
    checkoutMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {showSuccess && <SuccessModal onClose={() => setShowSuccess(false)} />}
      
      <div className="h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
      
      <header className="h-20 flex items-center justify-between px-8 border-b border-amber-900/20">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-serif tracking-[0.2em] text-amber-200">{store.name.toUpperCase()}</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-amber-400 hover:bg-amber-500/10"
          data-testid="button-cart"
        >
          <ShoppingCart className="h-5 w-5" />
        </Button>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
          <LuxuryImageGallery product={product} />

          <div className="space-y-8 lg:space-y-10">
            {product.category && (
              <span className="text-amber-500/80 text-sm tracking-[0.3em] uppercase font-light">
                {product.category}
              </span>
            )}
            
            <h1 className="text-4xl lg:text-6xl font-serif font-light tracking-tight" data-testid="product-title">
              {product.name}
            </h1>
            
            <div className="flex items-baseline gap-6">
              <span className="text-4xl lg:text-5xl font-light text-amber-400 font-serif" data-testid="product-price">
                ${product.price.toFixed(2)}
              </span>
              <div className="flex items-center gap-1 text-amber-500/60">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-amber-900/50 via-amber-700/30 to-transparent" />

            <p className="text-xl text-gray-400 leading-relaxed font-light" data-testid="product-description">
              {product.description}
            </p>

            {product.features && product.features.length > 0 && (
              <div className="space-y-4 py-6">
                {product.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-1 h-1 rounded-full bg-amber-500" />
                    <span className="text-gray-300 font-light tracking-wide" data-testid={`feature-${index}`}>
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-6 pt-6">
              <div className="flex items-center gap-6">
                <span className="text-sm tracking-widest text-gray-500 uppercase">Quantity</span>
                <div className="flex items-center border border-amber-900/50">
                  <button
                    className="px-5 py-4 hover:bg-amber-900/20 transition-colors text-amber-400"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    data-testid="button-decrease-qty"
                  >
                    -
                  </button>
                  <span className="px-8 py-4 font-light text-xl tracking-wider" data-testid="quantity-display">
                    {quantity}
                  </span>
                  <button
                    className="px-5 py-4 hover:bg-amber-900/20 transition-colors text-amber-400"
                    onClick={() => setQuantity(quantity + 1)}
                    data-testid="button-increase-qty"
                  >
                    +
                  </button>
                </div>
              </div>

              <Button
                className="w-full py-8 text-lg tracking-[0.2em] font-light bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:via-amber-400 hover:to-amber-500 rounded-none text-black"
                onClick={handleBuyNow}
                disabled={checkoutMutation.isPending}
                data-testid="button-buy-now"
              >
                {checkoutMutation.isPending ? "PROCESSING..." : "ACQUIRE NOW"}
              </Button>

              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-amber-900/30">
                {[
                  { icon: Truck, label: "Complimentary Delivery" },
                  { icon: Shield, label: "Lifetime Warranty" },
                  { icon: RotateCcw, label: "Easy Returns" },
                ].map((item, index) => (
                  <div key={index} className="text-center">
                    <item.icon className="w-6 h-6 mx-auto mb-2 text-amber-500/60" />
                    <span className="text-xs text-gray-500 tracking-wider">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {store.brandStory && (
          <section className="mt-32 pt-16 border-t border-amber-900/30">
            <div className="max-w-3xl mx-auto text-center">
              <span className="text-amber-500/60 text-sm tracking-[0.4em] uppercase">The Heritage</span>
              <h2 className="text-3xl lg:text-4xl font-serif font-light mt-4 mb-8">Our Story</h2>
              <p className="text-xl text-gray-400 leading-relaxed font-light" data-testid="brand-story">
                {store.brandStory}
              </p>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-amber-900/30 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-2xl font-serif text-amber-400/80 tracking-[0.2em] mb-2">{store.name.toUpperCase()}</p>
          {store.tagline && <p className="text-gray-600 italic font-light">{store.tagline}</p>}
          <div className="h-px w-24 mx-auto bg-gradient-to-r from-transparent via-amber-900/50 to-transparent mt-8" />
        </div>
      </footer>
    </div>
  );
}

function PlayfulTheme({ store, product }: { store: StoreWithProducts; product: Product }) {
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      setShowSuccess(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const trackMutation = useMutation({
    mutationFn: async (eventType: string) => {
      return apiRequest("POST", "/api/analytics/track", {
        storeId: store.id,
        eventType,
        metadata: { productId: product.id },
      });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/checkout", {
        productId: product.id,
        quantity,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        trackMutation.mutate("checkout_start");
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({
        title: "Oops!",
        description: "Something went wrong. Let's try again!",
        variant: "destructive",
      });
    },
  });

  const handleBuyNow = () => {
    checkoutMutation.mutate();
  };

  const handleAddToCart = () => {
    trackMutation.mutate("add_to_cart");
    toast({
      title: "Yay! Added to Cart",
      description: `${product.name} is ready for checkout!`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-purple-950 dark:via-indigo-950 dark:to-pink-950">
      {showSuccess && <SuccessModal onClose={() => setShowSuccess(false)} />}
      
      <div 
        className="py-3 text-center text-sm font-bold text-white"
        style={{ background: `linear-gradient(90deg, ${store.primaryColor}, ${store.secondaryColor || store.primaryColor}, ${store.primaryColor})` }}
      >
        <motion.div 
          className="flex items-center justify-center gap-2"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Sparkles className="w-4 h-4" />
          Free shipping + a surprise gift with every order!
          <Sparkles className="w-4 h-4" />
        </motion.div>
      </div>

      <header className="sticky top-0 z-40 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-purple-100 dark:border-purple-900 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <motion.div
            className="h-12 w-12 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg"
            style={{ background: `linear-gradient(135deg, ${store.primaryColor}, ${store.secondaryColor || store.primaryColor})` }}
            whileHover={{ rotate: [0, -5, 5, 0], scale: 1.05 }}
            transition={{ duration: 0.5 }}
          >
            {store.name[0]}
          </motion.div>
          <span className="font-extrabold text-xl" style={{ color: store.primaryColor }}>
            {store.name}
          </span>
        </div>
        <Button
          className="rounded-full px-6 shadow-lg"
          style={{ backgroundColor: store.primaryColor }}
          data-testid="button-cart"
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Cart ({quantity})
        </Button>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
          <div className="space-y-6">
            <PlayfulImageGallery product={product} primaryColor={store.primaryColor} />
          </div>

          <div className="space-y-6">
            {product.category && (
              <Badge
                className="rounded-full px-4 py-1 text-sm font-bold"
                style={{ backgroundColor: `${store.primaryColor}20`, color: store.primaryColor }}
              >
                {product.category}
              </Badge>
            )}
            
            <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight" data-testid="product-title">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-4 flex-wrap">
              <span
                className="text-4xl lg:text-5xl font-extrabold"
                style={{ color: store.primaryColor }}
                data-testid="product-price"
              >
                ${product.price.toFixed(2)}
              </span>
              <Badge className="rounded-full bg-green-400 text-green-900 border-0 px-4 py-1 text-sm font-bold">
                <Truck className="w-4 h-4 mr-1" />
                Free Shipping!
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                </motion.div>
              ))}
              <span className="text-sm font-bold ml-2">5,000+ happy customers!</span>
            </div>

            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed" data-testid="product-description">
              {product.description}
            </p>

            {product.features && product.features.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {product.features.map((feature, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-gray-800 shadow-md"
                    whileHover={{ scale: 1.03, y: -2 }}
                  >
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${store.primaryColor}20` }}
                    >
                      <Check className="h-5 w-5" style={{ color: store.primaryColor }} />
                    </div>
                    <span className="text-sm font-semibold" data-testid={`feature-${index}`}>{feature}</span>
                  </motion.div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 pt-4">
              <div className="flex items-center bg-white dark:bg-gray-800 rounded-full shadow-md overflow-hidden">
                <button
                  className="px-5 py-4 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-bold text-lg"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ color: store.primaryColor }}
                  data-testid="button-decrease-qty"
                >
                  -
                </button>
                <span className="px-6 py-4 font-extrabold text-xl" data-testid="quantity-display">{quantity}</span>
                <button
                  className="px-5 py-4 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-bold text-lg"
                  onClick={() => setQuantity(quantity + 1)}
                  style={{ color: store.primaryColor }}
                  data-testid="button-increase-qty"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                className="flex-1 rounded-full py-8 text-lg font-extrabold shadow-xl"
                style={{ backgroundColor: store.primaryColor }}
                onClick={handleBuyNow}
                disabled={checkoutMutation.isPending}
                data-testid="button-buy-now"
              >
                {checkoutMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                      <Sparkles className="w-5 h-5" />
                    </motion.div>
                    Getting Ready...
                  </span>
                ) : (
                  <>
                    <Zap className="w-5 h-5 mr-2" />
                    Buy Now!
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="rounded-full py-8 px-8 font-bold"
                style={{ borderColor: store.primaryColor, color: store.primaryColor }}
                onClick={handleAddToCart}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-3 pt-6">
              {trustBadges.map((badge, index) => (
                <motion.div
                  key={index}
                  className="flex flex-col items-center text-center p-4 rounded-2xl bg-white dark:bg-gray-800 shadow-md"
                  whileHover={{ y: -5 }}
                >
                  <badge.icon className="h-7 w-7 mb-2" style={{ color: store.primaryColor }} />
                  <span className="text-xs font-bold">{badge.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {store.brandStory && (
          <motion.section 
            className="mt-20 p-8 lg:p-12 rounded-[2rem] bg-white dark:bg-gray-800 shadow-xl"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-extrabold mb-6 text-center" style={{ color: store.primaryColor }}>
              Our Story
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed text-center max-w-3xl mx-auto" data-testid="brand-story">
              {store.brandStory}
            </p>
          </motion.section>
        )}

        <motion.section 
          className="mt-16 p-8 lg:p-12 rounded-[2rem] text-white text-center"
          style={{ background: `linear-gradient(135deg, ${store.primaryColor}, ${store.secondaryColor || store.primaryColor})` }}
          whileHover={{ scale: 1.01 }}
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Gift className="w-16 h-16 mx-auto mb-4" />
          </motion.div>
          <h2 className="text-3xl font-extrabold mb-4">Don't Miss Out!</h2>
          <p className="text-white/90 mb-8 text-lg">
            Order now and get a mystery gift with your purchase!
          </p>
          <Button 
            size="lg"
            className="bg-white text-gray-900 hover:bg-gray-100 rounded-full h-14 px-10 text-lg font-extrabold shadow-xl"
            onClick={handleBuyNow}
            disabled={checkoutMutation.isPending}
            data-testid="button-cta-buy"
          >
            Yes, I Want It!
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.section>
      </main>

      <footer className="py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <motion.p
            className="font-extrabold text-2xl mb-2"
            style={{ color: store.primaryColor }}
            whileHover={{ scale: 1.05 }}
          >
            {store.name}
          </motion.p>
          {store.tagline && <p className="text-gray-500">{store.tagline}</p>}
        </div>
      </footer>
    </div>
  );
}

export default function Storefront() {
  const [, params] = useRoute("/s/:slug");
  const slug = params?.slug;

  const { data: store, isLoading, error } = useQuery<StoreWithProducts>({
    queryKey: ["/api/storefront", slug],
    enabled: !!slug,
  });

  const trackVisitMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/analytics/track", {
        storeId: store?.id,
        eventType: "page_view",
      });
    },
  });

  useEffect(() => {
    if (store?.id) {
      trackVisitMutation.mutate();
    }
  }, [store?.id]);

  if (isLoading) {
    return <StorefrontSkeleton />;
  }

  if (error || !store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Store Not Found</h1>
          <p className="text-muted-foreground">
            This store doesn't exist or has been deactivated.
          </p>
        </div>
      </div>
    );
  }

  const product = store.products?.[0];
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">No Products Available</h1>
          <p className="text-muted-foreground">
            This store doesn't have any products yet.
          </p>
        </div>
      </div>
    );
  }

  switch (store.theme) {
    case "luxury":
      return <LuxuryTheme store={store} product={product} />;
    case "playful":
      return <PlayfulTheme store={store} product={product} />;
    default:
      return <MinimalistTheme store={store} product={product} />;
  }
}
