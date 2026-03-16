import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FlaskConical,
  ArrowLeft,
  Play,
  Pause,
  Trophy,
  Users,
  TrendingUp,
  DollarSign,
  BarChart3,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type { ExperimentWithVariants, VariantPerformance, Store } from "@shared/schema";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useState } from "react";

function calculateStatisticalSignificance(
  controlConversions: number,
  controlVisits: number,
  variantConversions: number,
  variantVisits: number
): number {
  if (controlVisits === 0 || variantVisits === 0) return 0;

  const pControl = controlConversions / controlVisits;
  const pVariant = variantConversions / variantVisits;
  const pPooled = (controlConversions + variantConversions) / (controlVisits + variantVisits);

  const se = Math.sqrt(pPooled * (1 - pPooled) * (1 / controlVisits + 1 / variantVisits));
  if (se === 0) return 0;

  const z = Math.abs(pVariant - pControl) / se;
  const significance = 2 * (1 - normalCDF(z));
  return Math.max(0, Math.min(100, (1 - significance) * 100));
}

function normalCDF(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
}

function VariantCard({
  variant,
  control,
  isWinning,
  onTrafficChange,
}: {
  variant: VariantPerformance;
  control?: VariantPerformance;
  isWinning: boolean;
  onTrafficChange: (percentage: number) => void;
}) {
  const conversionRate = variant.visits > 0
    ? ((variant.conversions / variant.visits) * 100).toFixed(2)
    : "0.00";
  const revenuePerVisit = variant.visits > 0
    ? (variant.revenue / variant.visits).toFixed(2)
    : "0.00";

  const significance = control && !variant.isControl
    ? calculateStatisticalSignificance(
        control.conversions,
        control.visits,
        variant.conversions,
        variant.visits
      )
    : 0;

  const lift = control && control.visits > 0 && variant.visits > 0
    ? (
        ((variant.conversions / variant.visits) - (control.conversions / control.visits)) /
        (control.conversions / control.visits) *
        100
      ).toFixed(1)
    : null;

  return (
    <Card className={`relative ${isWinning ? "ring-2 ring-green-500" : ""}`} data-testid={`variant-card-${variant.id}`}>
      {isWinning && (
        <div className="absolute -top-3 left-4">
          <Badge className="bg-green-500">
            <Trophy className="h-3 w-3 mr-1" />
            Leading
          </Badge>
        </div>
      )}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              {variant.name}
              {variant.isControl && (
                <Badge variant="outline">Control</Badge>
              )}
            </CardTitle>
          </div>
          {lift && !variant.isControl && (
            <Badge variant={parseFloat(lift) > 0 ? "default" : "destructive"}>
              {parseFloat(lift) > 0 ? "+" : ""}{lift}% lift
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <Users className="h-3 w-3" />
              <span className="text-xs">Visitors</span>
            </div>
            <p className="text-xl font-semibold">{variant.visits.toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <TrendingUp className="h-3 w-3" />
              <span className="text-xs">Conversion</span>
            </div>
            <p className="text-xl font-semibold">{conversionRate}%</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <BarChart3 className="h-3 w-3" />
              <span className="text-xs">Conversions</span>
            </div>
            <p className="text-xl font-semibold">{variant.conversions}</p>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <DollarSign className="h-3 w-3" />
              <span className="text-xs">Rev/Visit</span>
            </div>
            <p className="text-xl font-semibold">${revenuePerVisit}</p>
          </div>
        </div>

        {!variant.isControl && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Statistical Significance</span>
              <span className={significance >= 95 ? "text-green-500 font-medium" : ""}>
                {significance.toFixed(1)}%
              </span>
            </div>
            <Progress
              value={significance}
              className={`h-2 ${significance >= 95 ? "[&>div]:bg-green-500" : ""}`}
            />
            {significance >= 95 ? (
              <div className="flex items-center gap-2 text-sm text-green-500">
                <CheckCircle2 className="h-4 w-4" />
                <span>Statistically significant</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>Need more data for significance</span>
              </div>
            )}
          </div>
        )}

        <div className="space-y-2 pt-2 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Traffic Allocation</span>
            <span className="text-sm text-muted-foreground">{variant.trafficPercentage}%</span>
          </div>
          <Slider
            value={[variant.trafficPercentage || 50]}
            onValueChange={(value) => onTrafficChange(value[0])}
            max={100}
            step={5}
            className="w-full"
            data-testid={`slider-traffic-${variant.id}`}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export default function ExperimentDetail() {
  const [, params] = useRoute("/experiments/:id");
  const experimentId = params?.id;
  const { toast } = useToast();

  const { data: experiment, isLoading } = useQuery<ExperimentWithVariants>({
    queryKey: ["/api/experiments", experimentId],
    enabled: !!experimentId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      return apiRequest("PATCH", `/api/experiments/${experimentId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiments", experimentId] });
      toast({
        title: "Experiment Updated",
        description: "Status has been changed.",
      });
    },
  });

  const declareWinnerMutation = useMutation({
    mutationFn: async (winnerId: string) => {
      return apiRequest("POST", `/api/experiments/${experimentId}/declare-winner`, { winnerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiments", experimentId] });
      toast({
        title: "Winner Declared!",
        description: "The experiment has been completed.",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!experiment) {
    return (
      <div className="p-6">
        <Card className="py-16">
          <CardContent className="text-center">
            <FlaskConical className="h-16 w-16 mx-auto text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">Experiment not found</h3>
            <Link href="/experiments">
              <Button variant="outline" className="mt-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Experiments
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const variants: VariantPerformance[] = (experiment.variants || []).map((v) => ({
    ...v,
    conversionRate: v.visits > 0 ? (v.conversions / v.visits) * 100 : 0,
    revenuePerVisit: v.visits > 0 ? v.revenue / v.visits : 0,
    isWinning: false,
    statisticalSignificance: 0,
  }));

  const control = variants.find((v) => v.isControl);
  const bestVariant = variants.reduce((best, current) =>
    current.conversionRate > (best?.conversionRate || 0) ? current : best,
    variants[0]
  );

  variants.forEach((v) => {
    v.isWinning = v.id === bestVariant?.id;
  });

  const chartData = variants.map((v) => ({
    name: v.name,
    conversionRate: v.visits > 0 ? ((v.conversions / v.visits) * 100).toFixed(2) : 0,
    visitors: v.visits,
    revenue: v.revenue,
    isControl: v.isControl,
  }));

  const totalVisits = variants.reduce((sum, v) => sum + v.visits, 0);
  const totalConversions = variants.reduce((sum, v) => sum + v.conversions, 0);
  const totalRevenue = variants.reduce((sum, v) => sum + v.revenue, 0);

  const statusColors = {
    draft: "bg-muted text-muted-foreground",
    running: "bg-green-500/10 text-green-500",
    paused: "bg-amber-500/10 text-amber-500",
    completed: "bg-blue-500/10 text-blue-500",
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Link href="/experiments">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="h-12 w-12 rounded-md bg-chart-3/20 flex items-center justify-center">
            <FlaskConical className="h-6 w-6 text-chart-3" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold" data-testid="experiment-name">{experiment.name}</h1>
              <Badge className={statusColors[experiment.status || "draft"]}>
                {experiment.status}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Badge variant="outline" className="capitalize">
                {experiment.variantType}
              </Badge>
              {experiment.description && (
                <span className="text-sm">{experiment.description}</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {experiment.status === "draft" && (
            <Button
              onClick={() => updateStatusMutation.mutate("running")}
              data-testid="button-start"
            >
              <Play className="h-4 w-4 mr-2" />
              Start Experiment
            </Button>
          )}
          {experiment.status === "running" && (
            <>
              <Button
                variant="secondary"
                onClick={() => updateStatusMutation.mutate("paused")}
                data-testid="button-pause"
              >
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </Button>
              {bestVariant && (
                <Button
                  onClick={() => declareWinnerMutation.mutate(bestVariant.id)}
                  data-testid="button-declare-winner"
                >
                  <Trophy className="h-4 w-4 mr-2" />
                  Declare Winner
                </Button>
              )}
            </>
          )}
          {experiment.status === "paused" && (
            <Button
              onClick={() => updateStatusMutation.mutate("running")}
              data-testid="button-resume"
            >
              <Play className="h-4 w-4 mr-2" />
              Resume
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Visitors
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-visitors">
              {totalVisits.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Conversions
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-conversions">
              {totalConversions}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Conversion
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-avg-conversion">
              {totalVisits > 0 ? ((totalConversions / totalVisits) * 100).toFixed(1) : "0.0"}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-revenue">
              ${totalRevenue.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversion Rate Comparison</CardTitle>
          <CardDescription>
            Performance of each variant by conversion rate
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]" data-testid="conversion-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" domain={[0, "auto"]} unit="%" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`${value}%`, "Conversion Rate"]}
                />
                <Bar dataKey="conversionRate" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.isControl
                          ? "hsl(var(--muted-foreground))"
                          : `hsl(var(--chart-${(index % 5) + 1}))`
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-semibold mb-4">Variant Performance</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {variants.map((variant) => (
            <VariantCard
              key={variant.id}
              variant={variant}
              control={control}
              isWinning={variant.isWinning}
              onTrafficChange={(percentage) => {
                console.log(`Update ${variant.id} traffic to ${percentage}%`);
              }}
            />
          ))}
        </div>
      </div>

      {experiment.winnerId && (
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold">Winner Declared</h3>
                <p className="text-muted-foreground">
                  {variants.find((v) => v.id === experiment.winnerId)?.name} has been selected as the winner.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
