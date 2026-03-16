import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Store,
  ExternalLink,
  ArrowLeft,
  Eye,
  TrendingUp,
  DollarSign,
  Package,
  FlaskConical,
  Settings,
  Plus,
  Edit,
  Check,
  X,
} from "lucide-react";
import type { StoreWithProducts, Product, Experiment } from "@shared/schema";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useState } from "react";

const mockPerformanceData = [
  { date: "Week 1", visits: 120, conversions: 8, revenue: 240 },
  { date: "Week 2", visits: 180, conversions: 15, revenue: 450 },
  { date: "Week 3", visits: 220, conversions: 22, revenue: 660 },
  { date: "Week 4", visits: 280, conversions: 28, revenue: 840 },
];

function ProductCard({ product }: { product: Product }) {
  return (
    <Card className="overflow-hidden" data-testid={`product-card-${product.id}`}>
      {product.imageUrl && (
        <div className="aspect-square bg-muted">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-medium">{product.name}</h3>
            {product.category && (
              <Badge variant="secondary" className="mt-1 text-xs">
                {product.category}
              </Badge>
            )}
          </div>
          <Badge variant={product.isActive ? "default" : "outline"}>
            {product.isActive ? "Active" : "Draft"}
          </Badge>
        </div>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
          {product.description}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
          {product.cost && (
            <span className="text-sm text-muted-foreground">
              Cost: ${product.cost.toFixed(2)}
            </span>
          )}
        </div>
        <Button variant="outline" size="sm" className="w-full mt-3" data-testid={`button-edit-product-${product.id}`}>
          <Edit className="h-4 w-4 mr-2" />
          Edit Product
        </Button>
      </CardContent>
    </Card>
  );
}

function ExperimentCard({ experiment }: { experiment: Experiment }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover-elevate" data-testid={`experiment-card-${experiment.id}`}>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-md bg-chart-3/20 flex items-center justify-center">
          <FlaskConical className="h-5 w-5 text-chart-3" />
        </div>
        <div>
          <p className="font-medium">{experiment.name}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary" className="text-xs capitalize">
              {experiment.variantType}
            </Badge>
            <Badge
              variant={experiment.status === "running" ? "default" : "outline"}
              className="text-xs capitalize"
            >
              {experiment.status}
            </Badge>
          </div>
        </div>
      </div>
      <Link href={`/experiments/${experiment.id}`}>
        <Button variant="ghost" size="sm" data-testid={`button-view-experiment-${experiment.id}`}>
          View
        </Button>
      </Link>
    </div>
  );
}

export default function StoreDetail() {
  const [, params] = useRoute("/stores/:id");
  const storeId = params?.id;
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const { data: store, isLoading: storeLoading } = useQuery<StoreWithProducts>({
    queryKey: ["/api/stores", storeId],
    enabled: !!storeId,
  });

  const { data: experiments } = useQuery<Experiment[]>({
    queryKey: ["/api/experiments", { storeId }],
    enabled: !!storeId,
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (isActive: boolean) => {
      return apiRequest("PATCH", `/api/stores/${storeId}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stores", storeId] });
      toast({
        title: "Store Updated",
        description: `Store is now ${store?.isActive ? "paused" : "active"}.`,
      });
    },
  });

  if (storeLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="p-6">
        <Card className="py-16">
          <CardContent className="text-center">
            <Store className="h-16 w-16 mx-auto text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">Store not found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This store may have been deleted
            </p>
            <Link href="/stores">
              <Button variant="outline" className="mt-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Stores
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const conversionRate = store.totalVisits
    ? ((store.totalConversions || 0) / store.totalVisits * 100).toFixed(1)
    : "0.0";

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Link href="/stores">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div
            className="h-12 w-12 rounded-md flex items-center justify-center"
            style={{ backgroundColor: store.primaryColor || "#3B82F6" }}
          >
            <Store className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold" data-testid="store-name">{store.name}</h1>
              <Badge variant={store.isActive ? "default" : "secondary"}>
                {store.isActive ? "Active" : "Paused"}
              </Badge>
            </div>
            <p className="text-muted-foreground">/{store.slug}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 mr-4">
            <Label htmlFor="store-active" className="text-sm">Active</Label>
            <Switch
              id="store-active"
              checked={store.isActive ?? false}
              onCheckedChange={(checked) => toggleActiveMutation.mutate(checked)}
              data-testid="switch-store-active"
            />
          </div>
          <Button variant="outline" asChild data-testid="button-view-live">
            <a href={`/s/${store.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              View Live
            </a>
          </Button>
          <Link href={`/experiments/create?storeId=${store.id}`}>
            <Button data-testid="button-new-experiment">
              <FlaskConical className="h-4 w-4 mr-2" />
              New Experiment
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Visits
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-visits">
              {(store.totalVisits || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Conversions
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-conversions">
              {store.totalConversions || 0}
            </div>
            <p className="text-xs text-muted-foreground">{conversionRate}% rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-revenue">
              ${(store.totalRevenue || 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Products
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-products">
              {store.products?.length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="products" data-testid="tab-products">Products</TabsTrigger>
          <TabsTrigger value="experiments" data-testid="tab-experiments">Experiments</TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance</CardTitle>
              <CardDescription>Weekly visits and revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]" data-testid="store-performance-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockPerformanceData}>
                    <defs>
                      <linearGradient id="colorVisits2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorRevenue2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="visits"
                      stroke="hsl(var(--chart-1))"
                      fillOpacity={1}
                      fill="url(#colorVisits2)"
                      name="Visits"
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--chart-2))"
                      fillOpacity={1}
                      fill="url(#colorRevenue2)"
                      name="Revenue ($)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Brand Story</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{store.brandStory || "No brand story yet."}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Store Theme</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="capitalize text-sm">
                    {store.theme}
                  </Badge>
                  <div className="flex gap-2">
                    <div
                      className="h-6 w-6 rounded-full border"
                      style={{ backgroundColor: store.primaryColor || "#3B82F6" }}
                      title="Primary Color"
                    />
                    <div
                      className="h-6 w-6 rounded-full border"
                      style={{ backgroundColor: store.secondaryColor || "#1E40AF" }}
                      title="Secondary Color"
                    />
                  </div>
                </div>
                {store.tagline && (
                  <p className="text-sm italic text-muted-foreground">"{store.tagline}"</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">Products</h2>
              <p className="text-sm text-muted-foreground">
                Manage your store products
              </p>
            </div>
            <Button data-testid="button-add-product">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </div>
          {store.products && store.products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {store.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <Card className="py-12">
              <CardContent className="text-center">
                <Package className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <h3 className="mt-4 font-medium">No products yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add your first product to this store
                </p>
                <Button className="mt-4" data-testid="button-add-first-product">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="experiments" className="mt-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">Experiments</h2>
              <p className="text-sm text-muted-foreground">
                A/B tests running on this store
              </p>
            </div>
            <Link href={`/experiments/create?storeId=${store.id}`}>
              <Button data-testid="button-create-experiment">
                <Plus className="h-4 w-4 mr-2" />
                New Experiment
              </Button>
            </Link>
          </div>
          {experiments && experiments.length > 0 ? (
            <div className="space-y-3">
              {experiments.map((experiment) => (
                <ExperimentCard key={experiment.id} experiment={experiment} />
              ))}
            </div>
          ) : (
            <Card className="py-12">
              <CardContent className="text-center">
                <FlaskConical className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <h3 className="mt-4 font-medium">No experiments yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Start optimizing with A/B tests
                </p>
                <Link href={`/experiments/create?storeId=${store.id}`}>
                  <Button className="mt-4" data-testid="button-start-experiment">
                    <FlaskConical className="h-4 w-4 mr-2" />
                    Start Experiment
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Store Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Store Name</Label>
                  <Input defaultValue={store.name} disabled={!isEditing} data-testid="input-store-name" />
                </div>
                <div className="space-y-2">
                  <Label>URL Slug</Label>
                  <Input defaultValue={store.slug} disabled={!isEditing} data-testid="input-store-slug" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Tagline</Label>
                <Input defaultValue={store.tagline || ""} disabled={!isEditing} data-testid="input-store-tagline" />
              </div>
              <div className="space-y-2">
                <Label>Brand Story</Label>
                <Textarea
                  defaultValue={store.brandStory || ""}
                  disabled={!isEditing}
                  rows={4}
                  data-testid="input-store-brand-story"
                />
              </div>
              <div className="flex gap-4">
                <div className="space-y-2 flex-1">
                  <Label>Primary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      defaultValue={store.primaryColor || "#3B82F6"}
                      disabled={!isEditing}
                      className="w-12 h-9 p-1"
                    />
                    <Input
                      defaultValue={store.primaryColor || "#3B82F6"}
                      disabled={!isEditing}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div className="space-y-2 flex-1">
                  <Label>Secondary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      defaultValue={store.secondaryColor || "#1E40AF"}
                      disabled={!isEditing}
                      className="w-12 h-9 p-1"
                    />
                    <Input
                      defaultValue={store.secondaryColor || "#1E40AF"}
                      disabled={!isEditing}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                {isEditing ? (
                  <>
                    <Button variant="outline" onClick={() => setIsEditing(false)} data-testid="button-cancel-edit">
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    <Button data-testid="button-save-settings">
                      <Check className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setIsEditing(true)} data-testid="button-edit-settings">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Settings
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
