import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FlaskConical,
  Plus,
  Search,
  Play,
  Pause,
  Trophy,
  BarChart3,
  ArrowUpRight,
  TrendingUp,
  Users,
} from "lucide-react";
import type { Experiment, ExperimentWithVariants, Store } from "@shared/schema";
import { useState } from "react";

function ExperimentCard({ experiment }: { experiment: ExperimentWithVariants }) {
  const totalVisits = experiment.variants?.reduce((sum, v) => sum + (v.visits || 0), 0) || 0;
  const totalConversions = experiment.variants?.reduce((sum, v) => sum + (v.conversions || 0), 0) || 0;
  const conversionRate = totalVisits > 0 ? ((totalConversions / totalVisits) * 100).toFixed(1) : "0.0";

  const statusColors = {
    draft: "bg-muted text-muted-foreground",
    running: "bg-green-500/10 text-green-500",
    paused: "bg-amber-500/10 text-amber-500",
    completed: "bg-blue-500/10 text-blue-500",
  };

  const statusIcons = {
    draft: null,
    running: <Play className="h-3 w-3" />,
    paused: <Pause className="h-3 w-3" />,
    completed: <Trophy className="h-3 w-3" />,
  };

  return (
    <Card className="hover-elevate" data-testid={`experiment-card-${experiment.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-chart-3/20 flex items-center justify-center">
              <FlaskConical className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <CardTitle className="text-base">{experiment.name}</CardTitle>
              <CardDescription className="text-sm">
                {experiment.description || `Testing ${experiment.variantType}`}
              </CardDescription>
            </div>
          </div>
          <Badge
            className={`${statusColors[experiment.status || "draft"]} capitalize flex items-center gap-1`}
          >
            {statusIcons[experiment.status || "draft"]}
            {experiment.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="capitalize">
            {experiment.variantType}
          </Badge>
          <Badge variant="secondary">
            {experiment.variants?.length || 0} variants
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-4 p-3 rounded-lg bg-muted/50">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
              <Users className="h-3 w-3" />
            </div>
            <p className="text-lg font-semibold">{totalVisits.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Visitors</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
              <TrendingUp className="h-3 w-3" />
            </div>
            <p className="text-lg font-semibold">{conversionRate}%</p>
            <p className="text-xs text-muted-foreground">Conversion</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
              <BarChart3 className="h-3 w-3" />
            </div>
            <p className="text-lg font-semibold">{totalConversions}</p>
            <p className="text-xs text-muted-foreground">Conversions</p>
          </div>
        </div>

        {experiment.variants && experiment.variants.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Traffic Distribution</p>
            {experiment.variants.map((variant) => (
              <div key={variant.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    {variant.name}
                    {variant.isControl && (
                      <Badge variant="outline" className="text-xs">Control</Badge>
                    )}
                  </span>
                  <span className="text-muted-foreground">{variant.trafficPercentage}%</span>
                </div>
                <Progress value={variant.trafficPercentage || 0} className="h-1.5" />
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Link href={`/experiments/${experiment.id}`} className="flex-1">
            <Button variant="outline" className="w-full" data-testid={`button-view-experiment-${experiment.id}`}>
              View Details
              <ArrowUpRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
          {experiment.status === "draft" && (
            <Button data-testid={`button-start-experiment-${experiment.id}`}>
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
          )}
          {experiment.status === "running" && (
            <Button variant="secondary" data-testid={`button-pause-experiment-${experiment.id}`}>
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ExperimentCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-md" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-24" />
        </div>
        <Skeleton className="h-24 w-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <Skeleton className="h-9 w-full" />
      </CardContent>
    </Card>
  );
}

export default function Experiments() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const { data: experiments, isLoading } = useQuery<ExperimentWithVariants[]>({
    queryKey: ["/api/experiments"],
  });

  const filteredExperiments = experiments?.filter((exp) => {
    const matchesSearch = exp.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || exp.status === statusFilter;
    const matchesType = typeFilter === "all" || exp.variantType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const runningCount = experiments?.filter((e) => e.status === "running").length || 0;
  const completedCount = experiments?.filter((e) => e.status === "completed").length || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="experiments-title">Experiments</h1>
          <p className="text-muted-foreground">
            A/B tests to optimize your stores
          </p>
        </div>
        <Link href="/experiments/create">
          <Button data-testid="button-create-experiment">
            <Plus className="h-4 w-4 mr-2" />
            New Experiment
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Running
            </CardTitle>
            <Play className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-running">{runningCount}</div>
            <p className="text-xs text-muted-foreground">Active experiments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
            <Trophy className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-completed">{completedCount}</div>
            <p className="text-xs text-muted-foreground">With winners declared</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total
            </CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total">{experiments?.length || 0}</div>
            <p className="text-xs text-muted-foreground">All experiments</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search experiments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-experiments"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-type-filter">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="headline">Headline</SelectItem>
            <SelectItem value="description">Description</SelectItem>
            <SelectItem value="price">Price</SelectItem>
            <SelectItem value="layout">Layout</SelectItem>
            <SelectItem value="offer">Offer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <ExperimentCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredExperiments && filteredExperiments.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredExperiments.map((experiment) => (
            <ExperimentCard key={experiment.id} experiment={experiment} />
          ))}
        </div>
      ) : (
        <Card className="py-16">
          <CardContent className="text-center">
            <FlaskConical className="h-16 w-16 mx-auto text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No experiments found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {search || statusFilter !== "all" || typeFilter !== "all"
                ? "Try adjusting your filters"
                : "Start optimizing your stores with A/B tests"}
            </p>
            {!search && statusFilter === "all" && typeFilter === "all" && (
              <Link href="/experiments/create">
                <Button className="mt-4" data-testid="button-create-first-experiment">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Experiment
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
