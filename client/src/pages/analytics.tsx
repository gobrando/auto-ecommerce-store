import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  MousePointerClick,
  ShoppingCart,
  Trophy,
  ArrowUpRight,
} from "lucide-react";
import type { Store as StoreType, AnalyticsSummary } from "@shared/schema";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useState, useMemo } from "react";
import { Link } from "wouter";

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
        {trend && (
          <div className="flex items-center gap-1 mt-1">
            {trend.isPositive ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <span className={`text-sm ${trend.isPositive ? "text-green-500" : "text-red-500"}`}>
              {trend.isPositive ? "+" : ""}{trend.value}%
            </span>
            <span className="text-xs text-muted-foreground">vs last period</span>
          </div>
        )}
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

interface StorePerformance {
  name: string;
  id: string;
  visits: number;
  conversions: number;
  revenue: number;
  conversionRate: number;
}

function TopStoreRow({ store, rank }: { store: StorePerformance; rank: number }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover-elevate">
      <div className="flex items-center gap-3">
        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
          rank === 1 ? "bg-amber-500/20 text-amber-500" :
          rank === 2 ? "bg-slate-400/20 text-slate-500" :
          rank === 3 ? "bg-orange-400/20 text-orange-500" :
          "bg-muted text-muted-foreground"
        }`}>
          {rank}
        </div>
        <div>
          <p className="font-medium">{store.name}</p>
          <p className="text-sm text-muted-foreground">
            {store.visits.toLocaleString()} visits
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-semibold">${store.revenue.toLocaleString()}</p>
        <p className="text-sm text-muted-foreground">{store.conversionRate.toFixed(1)}% conv.</p>
      </div>
    </div>
  );
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("7d");
  const [selectedStore, setSelectedStore] = useState("all");

  const { data: stores, isLoading: storesLoading } = useQuery<StoreType[]>({
    queryKey: ["/api/stores"],
  });

  const { data: summary, isLoading: summaryLoading } = useQuery<AnalyticsSummary>({
    queryKey: ["/api/analytics/summary", { timeRange, storeId: selectedStore }],
  });

  const storePerformance = useMemo<StorePerformance[]>(() => {
    if (!stores) return [];
    return stores
      .map(store => ({
        name: store.name,
        id: store.id,
        visits: store.totalVisits || 0,
        conversions: store.totalConversions || 0,
        revenue: store.totalRevenue || 0,
        conversionRate: store.totalVisits ? ((store.totalConversions || 0) / store.totalVisits) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [stores]);

  const themeDistribution = useMemo(() => {
    if (!stores || stores.length === 0) return [];
    const counts = { minimalist: 0, luxury: 0, playful: 0 };
    stores.forEach(s => {
      if (s.theme && counts[s.theme as keyof typeof counts] !== undefined) {
        counts[s.theme as keyof typeof counts]++;
      }
    });
    const total = stores.length;
    return [
      { name: "Minimalist", value: Math.round((counts.minimalist / total) * 100) || 0, fill: "hsl(var(--chart-1))" },
      { name: "Luxury", value: Math.round((counts.luxury / total) * 100) || 0, fill: "hsl(var(--chart-2))" },
      { name: "Playful", value: Math.round((counts.playful / total) * 100) || 0, fill: "hsl(var(--chart-3))" },
    ].filter(d => d.value > 0);
  }, [stores]);

  const funnelData = useMemo(() => {
    const visits = summary?.totalVisits || 0;
    const conversions = summary?.totalConversions || 0;
    const productViews = Math.round(visits * 0.65);
    const addToCart = Math.round(visits * 0.28);
    const checkouts = Math.round(visits * 0.12);
    
    return [
      { stage: "Visits", value: visits, fill: "hsl(var(--chart-1))" },
      { stage: "Product View", value: productViews, fill: "hsl(var(--chart-2))" },
      { stage: "Add to Cart", value: addToCart, fill: "hsl(var(--chart-3))" },
      { stage: "Checkout", value: checkouts, fill: "hsl(var(--chart-4))" },
      { stage: "Purchase", value: conversions, fill: "hsl(var(--chart-5))" },
    ];
  }, [summary]);

  const totalVisits = summary?.totalVisits || 0;
  const totalConversions = summary?.totalConversions || 0;
  const totalRevenue = summary?.totalRevenue || 0;
  const conversionRate = summary?.conversionRate || 0;
  const avgOrderValue = summary?.averageOrderValue || 0;

  const isLoading = storesLoading || summaryLoading;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="analytics-title">Analytics</h1>
          <p className="text-muted-foreground">
            Performance insights across all stores
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedStore} onValueChange={setSelectedStore}>
            <SelectTrigger className="w-[180px]" data-testid="select-store-filter">
              <SelectValue placeholder="All Stores" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stores</SelectItem>
              {stores?.map((store) => (
                <SelectItem key={store.id} value={store.id}>
                  {store.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px]" data-testid="select-time-range">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {isLoading ? (
          <>
            {[...Array(5)].map((_, i) => (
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
              title="Total Visits"
              value={totalVisits.toLocaleString()}
              icon={Users}
            />
            <StatCard
              title="Page Views"
              value={Math.round(totalVisits * 2.4).toLocaleString()}
              icon={MousePointerClick}
            />
            <StatCard
              title="Conversions"
              value={totalConversions}
              icon={ShoppingCart}
            />
            <StatCard
              title="Conversion Rate"
              value={`${conversionRate.toFixed(2)}%`}
              icon={TrendingUp}
            />
            <StatCard
              title="Total Revenue"
              value={`$${totalRevenue.toLocaleString()}`}
              icon={DollarSign}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Store Performance
            </CardTitle>
            <CardDescription>
              Conversion rates across all active stores
            </CardDescription>
          </CardHeader>
          <CardContent>
            {storePerformance.length > 0 ? (
              <div className="h-[350px]" data-testid="trends-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={storePerformance}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="text-xs" />
                    <YAxis className="text-xs" yAxisId="left" />
                    <YAxis className="text-xs" yAxisId="right" orientation="right" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="visits" fill="hsl(var(--chart-1))" yAxisId="left" name="Visits" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="revenue" fill="hsl(var(--chart-2))" yAxisId="right" name="Revenue ($)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[350px] flex items-center justify-center text-muted-foreground">
                No store data yet. Create your first store to see analytics.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Top Performing Stores
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {storePerformance.length > 0 ? (
              <>
                {storePerformance.slice(0, 5).map((store, index) => (
                  <TopStoreRow key={store.id} store={store} rank={index + 1} />
                ))}
                <Link href="/stores">
                  <button className="w-full text-sm text-primary hover:underline flex items-center justify-center gap-1 mt-4" data-testid="link-view-all-stores">
                    View all stores
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </Link>
              </>
            ) : (
              <div className="py-8 text-center text-muted-foreground">
                No stores yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
            <CardDescription>
              Customer journey through your stores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]" data-testid="funnel-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="stage" type="category" width={100} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [value.toLocaleString(), "Users"]}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 p-4 rounded-lg bg-muted/50">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Overall Conversion</p>
                  <p className="text-xl font-bold" data-testid="overall-conversion">{conversionRate.toFixed(2)}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Avg Order Value</p>
                  <p className="text-xl font-bold" data-testid="avg-order-value">${avgOrderValue.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Theme Distribution</CardTitle>
            <CardDescription>
              Store themes and their usage
            </CardDescription>
          </CardHeader>
          <CardContent>
            {themeDistribution.length > 0 ? (
              <>
                <div className="h-[250px]" data-testid="theme-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={themeDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {themeDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                        formatter={(value: number) => [`${value}%`, "Share"]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4">
                  {themeDistribution.map((theme) => (
                    <div key={theme.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: theme.fill }}
                        />
                        <span>{theme.name}</span>
                      </div>
                      <span className="font-medium">{theme.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No theme data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {storePerformance.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Store Comparison</CardTitle>
            <CardDescription>
              Conversion rates across all active stores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]" data-testid="comparison-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={storePerformance}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)}%`, "Conversion Rate"]}
                  />
                  <Bar dataKey="conversionRate" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
