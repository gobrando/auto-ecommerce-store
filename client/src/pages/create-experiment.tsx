import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FlaskConical,
  ArrowLeft,
  ArrowRight,
  Plus,
  X,
  Sparkles,
  Type,
  FileText,
  DollarSign,
  Layout,
  Tag,
} from "lucide-react";
import type { Store, VariantType } from "@shared/schema";

const variantTypes: { value: VariantType; label: string; description: string; icon: React.ElementType }[] = [
  {
    value: "headline",
    label: "Headline",
    description: "Test different headlines and titles",
    icon: Type,
  },
  {
    value: "description",
    label: "Description",
    description: "Test product descriptions and copy",
    icon: FileText,
  },
  {
    value: "price",
    label: "Price",
    description: "Test different price points",
    icon: DollarSign,
  },
  {
    value: "layout",
    label: "Layout",
    description: "Test page layouts and designs",
    icon: Layout,
  },
  {
    value: "offer",
    label: "Offer",
    description: "Test discounts, bundles, and promotions",
    icon: Tag,
  },
];

interface VariantInput {
  id: string;
  name: string;
  content: string;
  trafficPercentage: number;
  isControl: boolean;
}

export default function CreateExperiment() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const preselectedStoreId = params.get("storeId");
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [storeId, setStoreId] = useState(preselectedStoreId || "");
  const [variantType, setVariantType] = useState<VariantType>("headline");
  const [variants, setVariants] = useState<VariantInput[]>([
    { id: "1", name: "Control", content: "", trafficPercentage: 50, isControl: true },
    { id: "2", name: "Variant A", content: "", trafficPercentage: 50, isControl: false },
  ]);

  const { data: stores } = useQuery<Store[]>({
    queryKey: ["/api/stores"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/experiments", {
        name,
        description,
        storeId,
        variantType,
        variants: variants.map((v) => ({
          name: v.name,
          content: { value: v.content },
          trafficPercentage: v.trafficPercentage,
          isControl: v.isControl,
        })),
      });
      return response;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiments"] });
      toast({
        title: "Experiment Created!",
        description: "Your A/B test is ready to run.",
      });
      setLocation(`/experiments/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addVariant = () => {
    const newId = String(variants.length + 1);
    const newTraffic = Math.floor(100 / (variants.length + 1));
    const updatedVariants = variants.map((v) => ({
      ...v,
      trafficPercentage: newTraffic,
    }));
    setVariants([
      ...updatedVariants,
      {
        id: newId,
        name: `Variant ${String.fromCharCode(65 + variants.length - 1)}`,
        content: "",
        trafficPercentage: 100 - newTraffic * variants.length,
        isControl: false,
      },
    ]);
  };

  const removeVariant = (id: string) => {
    if (variants.length <= 2) {
      toast({
        title: "Cannot Remove",
        description: "You need at least 2 variants.",
        variant: "destructive",
      });
      return;
    }
    const filtered = variants.filter((v) => v.id !== id);
    const newTraffic = Math.floor(100 / filtered.length);
    const remainder = 100 - newTraffic * filtered.length;
    setVariants(
      filtered.map((v, i) => ({
        ...v,
        trafficPercentage: newTraffic + (i === 0 ? remainder : 0),
      }))
    );
  };

  const updateVariant = (id: string, updates: Partial<VariantInput>) => {
    setVariants(variants.map((v) => (v.id === id ? { ...v, ...updates } : v)));
  };

  const distributeTrafficEvenly = () => {
    const evenTraffic = Math.floor(100 / variants.length);
    const remainder = 100 - evenTraffic * variants.length;
    setVariants(
      variants.map((v, i) => ({
        ...v,
        trafficPercentage: evenTraffic + (i === 0 ? remainder : 0),
      }))
    );
  };

  const totalTraffic = variants.reduce((sum, v) => sum + v.trafficPercentage, 0);
  const isValid = name && storeId && variants.every((v) => v.name && v.content) && totalTraffic === 100;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/experiments")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold" data-testid="create-experiment-title">Create Experiment</h1>
          <p className="text-muted-foreground">
            Set up a new A/B test for your store
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Experiment Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Headline Test Q1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-experiment-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="store">Store</Label>
                <Select value={storeId} onValueChange={setStoreId}>
                  <SelectTrigger id="store" data-testid="select-store">
                    <SelectValue placeholder="Select a store" />
                  </SelectTrigger>
                  <SelectContent>
                    {stores?.map((store) => (
                      <SelectItem key={store.id} value={store.id}>
                        {store.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                placeholder="What are you testing and why?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                data-testid="input-description"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>What to Test</CardTitle>
            <CardDescription>
              Choose the element you want to optimize
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={variantType}
              onValueChange={(value) => setVariantType(value as VariantType)}
              className="grid grid-cols-2 md:grid-cols-5 gap-4"
            >
              {variantTypes.map((type) => (
                <Label
                  key={type.value}
                  htmlFor={type.value}
                  className={`flex flex-col items-center p-4 rounded-lg border-2 cursor-pointer hover-elevate ${
                    variantType === type.value
                      ? "border-primary bg-primary/5"
                      : "border-transparent bg-muted"
                  }`}
                >
                  <RadioGroupItem
                    value={type.value}
                    id={type.value}
                    className="sr-only"
                  />
                  <type.icon className="h-6 w-6 mb-2" />
                  <span className="font-medium text-sm">{type.label}</span>
                </Label>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle>Variants</CardTitle>
                <CardDescription>
                  Create different versions to test against each other
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={distributeTrafficEvenly} data-testid="button-distribute-evenly">
                  Distribute Evenly
                </Button>
                <Button variant="outline" size="sm" onClick={addVariant} data-testid="button-add-variant">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Variant
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {variants.map((variant, index) => (
              <div
                key={variant.id}
                className="p-4 rounded-lg bg-muted/50 space-y-4"
                data-testid={`variant-${variant.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <Input
                        value={variant.name}
                        onChange={(e) => updateVariant(variant.id, { name: e.target.value })}
                        className="font-medium h-8"
                        data-testid={`input-variant-name-${variant.id}`}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={variant.isControl}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setVariants(
                              variants.map((v) => ({
                                ...v,
                                isControl: v.id === variant.id,
                              }))
                            );
                          }
                        }}
                        data-testid={`switch-control-${variant.id}`}
                      />
                      <Label className="text-sm text-muted-foreground">Control</Label>
                    </div>
                    {!variant.isControl && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeVariant(variant.id)}
                        data-testid={`button-remove-variant-${variant.id}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Content</Label>
                  {variantType === "price" ? (
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="29.99"
                      value={variant.content}
                      onChange={(e) => updateVariant(variant.id, { content: e.target.value })}
                      data-testid={`input-variant-content-${variant.id}`}
                    />
                  ) : (
                    <Textarea
                      placeholder={
                        variantType === "headline"
                          ? "Enter headline text..."
                          : variantType === "description"
                          ? "Enter description text..."
                          : variantType === "offer"
                          ? "Enter offer details..."
                          : "Enter variant content..."
                      }
                      value={variant.content}
                      onChange={(e) => updateVariant(variant.id, { content: e.target.value })}
                      rows={2}
                      data-testid={`input-variant-content-${variant.id}`}
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Traffic Allocation</Label>
                    <span className="text-sm font-medium">{variant.trafficPercentage}%</span>
                  </div>
                  <Slider
                    value={[variant.trafficPercentage]}
                    onValueChange={(value) => {
                      const diff = value[0] - variant.trafficPercentage;
                      const otherVariants = variants.filter((v) => v.id !== variant.id);
                      const totalOther = otherVariants.reduce((sum, v) => sum + v.trafficPercentage, 0);
                      if (totalOther - diff < 0) return;

                      setVariants(
                        variants.map((v) => {
                          if (v.id === variant.id) {
                            return { ...v, trafficPercentage: value[0] };
                          }
                          const proportion = v.trafficPercentage / totalOther;
                          return {
                            ...v,
                            trafficPercentage: Math.max(0, Math.round(v.trafficPercentage - diff * proportion)),
                          };
                        })
                      );
                    }}
                    max={100}
                    step={5}
                    data-testid={`slider-traffic-${variant.id}`}
                  />
                </div>
              </div>
            ))}

            {totalTraffic !== 100 && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Traffic allocation must equal 100% (currently {totalTraffic}%)
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button variant="outline" onClick={() => setLocation("/experiments")} data-testid="button-cancel">
            Cancel
          </Button>
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!isValid || createMutation.isPending}
            data-testid="button-create-experiment"
          >
            {createMutation.isPending ? (
              "Creating..."
            ) : (
              <>
                Create Experiment
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
