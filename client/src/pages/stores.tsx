import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Store,
  Plus,
  Search,
  ExternalLink,
  MoreVertical,
  TrendingUp,
  Eye,
  DollarSign,
  Edit,
  Trash2,
  Pause,
  Play,
} from "lucide-react";
import type { Store as StoreType } from "@shared/schema";
import { useState } from "react";

function StoreCard({ store }: { store: StoreType }) {
  const conversionRate = store.totalVisits
    ? ((store.totalConversions || 0) / store.totalVisits * 100).toFixed(1)
    : "0.0";

  const themeStyles = {
    minimalist: "bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800",
    luxury: "bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900",
    playful: "bg-gradient-to-br from-pink-50 to-purple-100 dark:from-pink-950 dark:to-purple-900",
  };

  return (
    <Card className="group overflow-hidden hover-elevate" data-testid={`store-card-${store.id}`}>
      <div
        className={`h-32 relative ${themeStyles[store.theme || "minimalist"]}`}
      >
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background: `linear-gradient(135deg, ${store.primaryColor}20 0%, ${store.secondaryColor}20 100%)`,
          }}
        />
        <div className="absolute top-3 left-3">
          <Badge variant={store.isActive ? "default" : "secondary"}>
            {store.isActive ? "Active" : "Paused"}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 bg-background/80 backdrop-blur-sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Edit className="h-4 w-4 mr-2" />
                Edit Store
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ExternalLink className="h-4 w-4 mr-2" />
                View Live
              </DropdownMenuItem>
              <DropdownMenuItem>
                {store.isActive ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Pause Store
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Activate Store
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div
          className="absolute bottom-3 left-3 h-10 w-10 rounded-md flex items-center justify-center"
          style={{ backgroundColor: store.primaryColor || "#3B82F6" }}
        >
          <Store className="h-5 w-5 text-white" />
        </div>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{store.name}</CardTitle>
            <CardDescription className="text-sm">
              /{store.slug}
            </CardDescription>
          </div>
          <Badge variant="outline" className="capitalize">
            {store.theme}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {store.tagline && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {store.tagline}
          </p>
        )}
        <div className="grid grid-cols-3 gap-4 pt-2 border-t">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground">
              <Eye className="h-3 w-3" />
            </div>
            <p className="text-lg font-semibold" data-testid={`store-visits-${store.id}`}>
              {(store.totalVisits || 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Visits</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
            </div>
            <p className="text-lg font-semibold" data-testid={`store-conversion-${store.id}`}>
              {conversionRate}%
            </p>
            <p className="text-xs text-muted-foreground">Conv.</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground">
              <DollarSign className="h-3 w-3" />
            </div>
            <p className="text-lg font-semibold" data-testid={`store-revenue-${store.id}`}>
              ${(store.totalRevenue || 0).toFixed(0)}
            </p>
            <p className="text-xs text-muted-foreground">Revenue</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Link href={`/stores/${store.id}`} className="flex-1">
            <Button variant="outline" className="w-full" data-testid={`button-manage-${store.id}`}>
              Manage
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            asChild
          >
            <a
              href={`/s/${store.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`button-view-live-${store.id}`}
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StoreCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="h-32 rounded-none" />
      <CardHeader className="pb-2">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-20 mt-1" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full mb-4" />
        <div className="grid grid-cols-3 gap-4 pt-2 border-t">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="text-center space-y-1">
              <Skeleton className="h-6 w-12 mx-auto" />
              <Skeleton className="h-3 w-8 mx-auto" />
            </div>
          ))}
        </div>
        <Skeleton className="h-9 w-full mt-4" />
      </CardContent>
    </Card>
  );
}

export default function Stores() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [themeFilter, setThemeFilter] = useState<string>("all");

  const { data: stores, isLoading } = useQuery<StoreType[]>({
    queryKey: ["/api/stores"],
  });

  const filteredStores = stores?.filter((store) => {
    const matchesSearch =
      store.name.toLowerCase().includes(search.toLowerCase()) ||
      store.slug.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && store.isActive) ||
      (statusFilter === "paused" && !store.isActive);
    const matchesTheme = themeFilter === "all" || store.theme === themeFilter;
    return matchesSearch && matchesStatus && matchesTheme;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="stores-title">My Stores</h1>
          <p className="text-muted-foreground">
            Manage all your generated storefronts
          </p>
        </div>
        <Link href="/create">
          <Button data-testid="button-create-store">
            <Plus className="h-4 w-4 mr-2" />
            Create Store
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search stores..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-stores"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
          </SelectContent>
        </Select>
        <Select value={themeFilter} onValueChange={setThemeFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-theme-filter">
            <SelectValue placeholder="Theme" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Themes</SelectItem>
            <SelectItem value="minimalist">Minimalist</SelectItem>
            <SelectItem value="luxury">Luxury</SelectItem>
            <SelectItem value="playful">Playful</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <StoreCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredStores && filteredStores.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      ) : (
        <Card className="py-16">
          <CardContent className="text-center">
            <Store className="h-16 w-16 mx-auto text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No stores found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {search || statusFilter !== "all" || themeFilter !== "all"
                ? "Try adjusting your filters"
                : "Create your first AI-generated store"}
            </p>
            {!search && statusFilter === "all" && themeFilter === "all" && (
              <Link href="/create">
                <Button className="mt-4" data-testid="button-create-first-store">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Store
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
