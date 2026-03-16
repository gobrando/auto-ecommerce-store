import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Search,
  Package,
  Truck,
  Star,
  DollarSign,
  ArrowRight,
  ShoppingCart,
  Globe,
  Clock,
  TrendingUp,
  Store,
  Plus,
  ExternalLink,
} from "lucide-react";
import type { SupplierProduct, Store as StoreType } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

function ProfitBadge({ cost, retail }: { cost: number; retail: number }) {
  const margin = ((retail - cost) / retail * 100).toFixed(0);
  const profit = (retail - cost).toFixed(2);
  return (
    <div className="flex items-center gap-1.5">
      <Badge variant="secondary">
        <TrendingUp className="h-3 w-3 mr-1" />
        {margin}% margin
      </Badge>
      <span className="text-xs text-muted-foreground">${profit} profit</span>
    </div>
  );
}

function CatalogProductCard({
  product,
  onImport,
}: {
  product: SupplierProduct;
  onImport: (product: SupplierProduct) => void;
}) {
  return (
    <Card className="group overflow-hidden hover-elevate" data-testid={`catalog-product-${product.id}`}>
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            data-testid={`catalog-image-${product.id}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge variant="secondary">{product.category}</Badge>
        </div>
        {product.rating && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded-md px-2 py-1">
            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
            <span className="text-xs font-medium">{product.rating}</span>
          </div>
        )}
      </div>
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-sm leading-tight line-clamp-2" data-testid={`catalog-name-${product.id}`}>
            {product.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">{product.supplierName}</p>
        </div>

        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground line-through">${product.cost.toFixed(2)} cost</span>
          <span className="text-lg font-bold">${product.suggestedRetailPrice.toFixed(2)}</span>
        </div>

        <ProfitBadge cost={product.cost} retail={product.suggestedRetailPrice} />

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {product.shippingTimeMin}-{product.shippingTimeMax} days
          </span>
          <span className="flex items-center gap-1">
            <Globe className="h-3 w-3" />
            {(product.shippingRegions as string[])?.length || 0} regions
          </span>
        </div>

        <Button
          className="w-full"
          onClick={() => onImport(product)}
          data-testid={`button-import-${product.id}`}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Import to Store
        </Button>
      </CardContent>
    </Card>
  );
}

function ImportDialog({
  product,
  open,
  onClose,
}: {
  product: SupplierProduct | null;
  open: boolean;
  onClose: () => void;
}) {
  const [retailPrice, setRetailPrice] = useState("");
  const [storeName, setStoreName] = useState("");
  const [selectedStore, setSelectedStore] = useState<string>("");
  const [importMode, setImportMode] = useState<"new" | "existing">("new");
  const [theme, setTheme] = useState("minimalist");
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: stores } = useQuery<StoreType[]>({
    queryKey: ["/api/stores"],
  });

  const importToExisting = useMutation({
    mutationFn: async (data: { supplierProductId: string; storeId: string; retailPrice?: number }) => {
      const res = await apiRequest("POST", "/api/catalog/import", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stores"] });
      toast({ title: "Product imported to your store!" });
      onClose();
    },
    onError: (error: Error) => {
      toast({ title: "Import failed", description: error.message, variant: "destructive" });
    },
  });

  const importWithNewStore = useMutation({
    mutationFn: async (data: { supplierProductId: string; retailPrice?: number; storeName?: string; theme?: string }) => {
      const res = await apiRequest("POST", "/api/catalog/import-with-store", data);
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/stores"] });
      toast({ title: "New store created with product!" });
      onClose();
      navigate(`/stores/${data.id}`);
    },
    onError: (error: Error) => {
      toast({ title: "Import failed", description: error.message, variant: "destructive" });
    },
  });

  if (!product) return null;

  const price = retailPrice ? parseFloat(retailPrice) : product.suggestedRetailPrice;
  const profit = price - product.cost;
  const margin = ((profit / price) * 100).toFixed(0);

  const handleImport = () => {
    if (importMode === "existing" && selectedStore) {
      importToExisting.mutate({
        supplierProductId: product.id,
        storeId: selectedStore,
        retailPrice: retailPrice ? parseFloat(retailPrice) : undefined,
      });
    } else {
      importWithNewStore.mutate({
        supplierProductId: product.id,
        retailPrice: retailPrice ? parseFloat(retailPrice) : undefined,
        storeName: storeName || undefined,
        theme,
      });
    }
  };

  const isPending = importToExisting.isPending || importWithNewStore.isPending;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg" data-testid="import-dialog">
        <DialogHeader>
          <DialogTitle>Import Product</DialogTitle>
          <DialogDescription>
            Add "{product.name}" to your store
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-4">
            {product.imageUrl && (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-20 h-20 rounded-md object-cover"
              />
            )}
            <div className="flex-1">
              <p className="font-medium text-sm">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.supplierName}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-muted-foreground">Cost: ${product.cost.toFixed(2)}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Ships in {product.shippingTimeMin}-{product.shippingTimeMax} days
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Your Retail Price</Label>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <Input
                type="number"
                step="0.01"
                placeholder={product.suggestedRetailPrice.toFixed(2)}
                value={retailPrice}
                onChange={(e) => setRetailPrice(e.target.value)}
                data-testid="input-retail-price"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Profit: ${profit.toFixed(2)} ({margin}% margin)
            </p>
          </div>

          <div className="space-y-2">
            <Label>Import To</Label>
            <div className="flex gap-2">
              <Button
                variant={importMode === "new" ? "default" : "outline"}
                size="sm"
                onClick={() => setImportMode("new")}
                className="toggle-elevate"
                data-testid="button-new-store"
              >
                <Plus className="h-4 w-4 mr-1" />
                New Store
              </Button>
              <Button
                variant={importMode === "existing" ? "default" : "outline"}
                size="sm"
                onClick={() => setImportMode("existing")}
                className="toggle-elevate"
                data-testid="button-existing-store"
              >
                <Store className="h-4 w-4 mr-1" />
                Existing Store
              </Button>
            </div>
          </div>

          {importMode === "new" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Store Name (optional)</Label>
                <Input
                  placeholder="Auto-generated if empty"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  data-testid="input-store-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Theme</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger data-testid="select-theme">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minimalist">Minimalist</SelectItem>
                    <SelectItem value="luxury">Luxury</SelectItem>
                    <SelectItem value="playful">Playful</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {importMode === "existing" && (
            <div className="space-y-2">
              <Label>Select Store</Label>
              <Select value={selectedStore} onValueChange={setSelectedStore}>
                <SelectTrigger data-testid="select-store">
                  <SelectValue placeholder="Choose a store" />
                </SelectTrigger>
                <SelectContent>
                  {stores?.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-import">
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={isPending || (importMode === "existing" && !selectedStore)}
            data-testid="button-confirm-import"
          >
            {isPending ? "Importing..." : "Import Product"}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [importProduct, setImportProduct] = useState<SupplierProduct | null>(null);

  const { data: products, isLoading } = useQuery<SupplierProduct[]>({
    queryKey: ["/api/catalog", { category, search }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (category !== "all") params.set("category", category);
      if (search) params.set("search", search);
      const res = await fetch(`/api/catalog?${params}`);
      return res.json();
    },
  });

  const { data: categories } = useQuery<string[]>({
    queryKey: ["/api/catalog/categories"],
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold" data-testid="text-catalog-title">Product Catalog</h1>
        <p className="text-muted-foreground">
          Browse dropshipping products and import them to create instant stores
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-catalog-search"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="outline">
          <Package className="h-3 w-3 mr-1" />
          {products?.length || 0} products
        </Badge>
        <Badge variant="outline">
          <Truck className="h-3 w-3 mr-1" />
          Multiple suppliers
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="aspect-square" />
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-9 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product) => (
            <CatalogProductCard
              key={product.id}
              product={product}
              onImport={setImportProduct}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">No products found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or category filter
            </p>
          </CardContent>
        </Card>
      )}

      <ImportDialog
        product={importProduct}
        open={!!importProduct}
        onClose={() => setImportProduct(null)}
      />
    </div>
  );
}
