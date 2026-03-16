import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Store,
  TrendingUp,
  DollarSign,
  MousePointerClick,
  Plus,
  ArrowUpRight,
  FlaskConical,
  BarChart3,
} from "lucide-react";
import type { Store as StoreType, Experiment } from "@shared/schema";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DashboardStats {
  totalStores: number;
  activeExperiments: number;
  totalVisits: number;
  totalConversions: number;
  totalRevenue: number;
  conversionRate: number;
}

const mockChartData = [
  { date: "Mon", visits: 120, conversions: 12, revenue: 340 },
  { date: "Tue", visits: 180, conversions: 22, revenue: 520 },
  { date: "Wed", visits: 150, conversions: 18, revenue: 420 },
  { date: "Thu", visits: 220, conversions: 28, revenue: 680 },
  { date: "Fri", visits: 280, conversions: 35, revenue: 890 },
  { date: "Sat", visits: 320, conversions: 42, revenue: 1100 },
  { date: "Sun", visits: 250, conversions: 32, revenue: 780 },
];

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
}: {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ElementType;
  trend?: { value: number; isPositive: boolean };
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
          {value}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
        {trend && (
          <div className="flex items-center gap-1 mt-1">
            <Badge
              variant={trend.isPositive ? "default" : "destructive"}
              className="text-xs"
            >
              {trend.isPositive ? "+" : ""}{trend.value}%
            </Badge>
            <span className="text-xs text-muted-foreground">vs last week</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RecentStoreCard({ store }: { store: StoreType }) {
  const conversionRate = store.totalVisits
    ? ((store.totalConversions || 0) / store.totalVisits * 100).toFixed(1)
    : "0.0";

  return (
    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover-elevate">
      <div className="flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-md flex items-center justify-center"
          style={{ backgroundColor: store.primaryColor || "#3B82F6" }}
        >
          <Store className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-medium" data-testid={`store-name-${store.id}`}>{store.name}</p>
          <p className="text-sm text-muted-foreground">{store.slug}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">${(store.totalRevenue || 0).toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">{conversionRate}% conv.</p>
        </div>
        <Link href={`/stores/${store.id}`}>
          <Button variant="ghost" size="icon" data-testid={`view-store-${store.id}`}>
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

function ActiveExperimentCard({ experiment }: { experiment: Experiment }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover-elevate">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-md bg-chart-3/20 flex items-center justify-center">
          <FlaskConical className="h-5 w-5 text-chart-3" />
        </div>
        <div>
          <p className="font-medium" data-testid={`experiment-name-${experiment.id}`}>{experiment.name}</p>
          <Badge variant="secondary" className="text-xs mt-1">
            {experiment.variantType}
          </Badge>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Badge
          variant={experiment.status === "running" ? "default" : "secondary"}
          className="capitalize"
        >
          {experiment.status}
        </Badge>
        <Link href={`/experiments/${experiment.id}`}>
          <Button variant="ghost" size="icon" data-testid={`view-experiment-${experiment.id}`}>
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: recentStores, isLoading: storesLoading } = useQuery<StoreType[]>({
    queryKey: ["/api/stores", { limit: 5 }],
  });

  const { data: activeExperiments, isLoading: experimentsLoading } = useQuery<Experiment[]>({
    queryKey: ["/api/experiments", { status: "running" }],
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="dashboard-title">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your ecommerce empire
          </p>
        </div>
        <Link href="/create">
          <Button data-testid="button-create-store">
            <Plus className="h-4 w-4 mr-2" />
            Create Store
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="Total Stores"
              value={stats?.totalStores || 0}
              icon={Store}
              description="Active storefronts"
            />
            <StatCard
              title="Total Visits"
              value={(stats?.totalVisits || 0).toLocaleString()}
              icon={MousePointerClick}
              trend={{ value: 12.5, isPositive: true }}
            />
            <StatCard
              title="Conversion Rate"
              value={`${(stats?.conversionRate || 0).toFixed(1)}%`}
              icon={TrendingUp}
              trend={{ value: 2.3, isPositive: true }}
            />
            <StatCard
              title="Total Revenue"
              value={`$${(stats?.totalRevenue || 0).toLocaleString()}`}
              icon={DollarSign}
              trend={{ value: 18.2, isPositive: true }}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Performance Overview
            </CardTitle>
            <CardDescription>
              Weekly visits and revenue across all stores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]" data-testid="performance-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockChartData}>
                  <defs>
                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#colorVisits)"
                    name="Visits"
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--chart-2))"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    name="Revenue ($)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5" />
                Active Experiments
              </CardTitle>
              <Badge variant="secondary">
                {activeExperiments?.length || 0}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {experimentsLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : activeExperiments && activeExperiments.length > 0 ? (
              activeExperiments.slice(0, 4).map((experiment) => (
                <ActiveExperimentCard key={experiment.id} experiment={experiment} />
              ))
            ) : (
              <div className="text-center py-8">
                <FlaskConical className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No active experiments
                </p>
                <Link href="/experiments/create">
                  <Button variant="outline" size="sm" className="mt-3" data-testid="button-create-experiment">
                    Start an experiment
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <Store className="h-5 w-5" />
              Recent Stores
            </CardTitle>
            <Link href="/stores">
              <Button variant="ghost" size="sm" data-testid="view-all-stores">
                View all
                <ArrowUpRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {storesLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : recentStores && recentStores.length > 0 ? (
            recentStores.slice(0, 5).map((store) => (
              <RecentStoreCard key={store.id} store={store} />
            ))
          ) : (
            <div className="text-center py-8">
              <Store className="h-12 w-12 mx-auto text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No stores created yet
              </p>
              <Link href="/create">
                <Button variant="outline" size="sm" className="mt-3" data-testid="button-create-first-store">
                  Create your first store
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
