import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Upload,
  ImageIcon,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Store,
  Palette,
  FileText,
  Check,
  Loader2,
  X,
} from "lucide-react";
import type { GeneratedBrand, GeneratedProduct, Theme } from "@shared/schema";

type WizardStep = "upload" | "generating" | "review" | "launching";

interface GenerationProgress {
  step: string;
  percentage: number;
}

const themeOptions: { value: Theme; label: string; description: string }[] = [
  {
    value: "minimalist",
    label: "Minimalist",
    description: "Clean whites, ample whitespace, photography-focused",
  },
  {
    value: "luxury",
    label: "Luxury",
    description: "Deep backgrounds, serif headlines, elevated spacing",
  },
  {
    value: "playful",
    label: "Playful",
    description: "Bright accents, rounded corners, energetic layouts",
  },
];

export default function CreateStore() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState<WizardStep>("upload");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [price, setPrice] = useState<string>("");
  const [cost, setCost] = useState<string>("");
  const [generationProgress, setGenerationProgress] = useState<GenerationProgress>({
    step: "",
    percentage: 0,
  });
  const [generatedBrand, setGeneratedBrand] = useState<GeneratedBrand | null>(null);
  const [generatedProduct, setGeneratedProduct] = useState<GeneratedProduct | null>(null);
  const [editedBrand, setEditedBrand] = useState<GeneratedBrand | null>(null);
  const [editedProduct, setEditedProduct] = useState<GeneratedProduct | null>(null);

  const handleImageDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleImageSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const generateMutation = useMutation({
    mutationFn: async () => {
      if (!imageFile) throw new Error("No image selected");

      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("price", price);
      formData.append("cost", cost);

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Generation failed");
      }

      return response.json();
    },
    onSuccess: (data: { brand: GeneratedBrand; product: GeneratedProduct }) => {
      setGeneratedBrand(data.brand);
      setGeneratedProduct(data.product);
      setEditedBrand(data.brand);
      setEditedProduct(data.product);
      setStep("review");
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
      setStep("upload");
    },
  });

  const createStoreMutation = useMutation({
    mutationFn: async () => {
      if (!editedBrand || !editedProduct || !imageFile) {
        throw new Error("Missing required data");
      }

      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("brand", JSON.stringify(editedBrand));
      formData.append("product", JSON.stringify(editedProduct));
      formData.append("price", price);
      formData.append("cost", cost);

      const response = await fetch("/api/stores", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Store creation failed");
      }

      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/stores"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Store Created!",
        description: `Your store "${data.name}" is now live.`,
      });
      setLocation(`/stores/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
      setStep("review");
    },
  });

  const handleStartGeneration = () => {
    if (!imageFile || !price) {
      toast({
        title: "Missing Information",
        description: "Please upload an image and set a price.",
        variant: "destructive",
      });
      return;
    }
    setStep("generating");
    simulateProgress();
    generateMutation.mutate();
  };

  const simulateProgress = () => {
    const steps = [
      { step: "Analyzing product image...", percentage: 15 },
      { step: "Identifying product features...", percentage: 30 },
      { step: "Generating brand concept...", percentage: 45 },
      { step: "Creating brand story...", percentage: 60 },
      { step: "Writing product description...", percentage: 75 },
      { step: "Generating FAQs...", percentage: 90 },
      { step: "Finalizing content...", percentage: 100 },
    ];

    let index = 0;
    const interval = setInterval(() => {
      if (index < steps.length) {
        setGenerationProgress(steps[index]);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 1500);
  };

  const handleLaunchStore = () => {
    setStep("launching");
    createStoreMutation.mutate();
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" data-testid="create-store-title">Create New Store</h1>
        <p className="text-muted-foreground">
          Upload a product image and let AI generate your entire brand
        </p>
      </div>

      <div className="flex items-center gap-2 mb-8">
        {["upload", "generating", "review", "launching"].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step === s
                  ? "bg-primary text-primary-foreground"
                  : ["upload", "generating", "review", "launching"].indexOf(step) > i
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {["upload", "generating", "review", "launching"].indexOf(step) > i ? (
                <Check className="h-4 w-4" />
              ) : (
                i + 1
              )}
            </div>
            {i < 3 && (
              <div
                className={`h-0.5 w-12 ${
                  ["upload", "generating", "review", "launching"].indexOf(step) > i
                    ? "bg-primary"
                    : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {step === "upload" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Product Image
              </CardTitle>
              <CardDescription>
                Upload a high-quality image of your product
              </CardDescription>
            </CardHeader>
            <CardContent>
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    className="w-full aspect-square object-cover rounded-lg"
                    data-testid="image-preview"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={clearImage}
                    data-testid="button-clear-image"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div
                  className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-12 text-center hover-elevate cursor-pointer"
                  onDrop={handleImageDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => document.getElementById("image-input")?.click()}
                  data-testid="image-dropzone"
                >
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                  <p className="mt-4 text-sm font-medium">
                    Drop your product image here
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    or click to browse
                  </p>
                  <input
                    id="image-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                    data-testid="input-image"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  Product Details
                </CardTitle>
                <CardDescription>
                  Set your pricing to calculate margins
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Selling Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="29.99"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    data-testid="input-price"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cost">Cost ($ optional)</Label>
                  <Input
                    id="cost"
                    type="number"
                    step="0.01"
                    placeholder="10.00"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    data-testid="input-cost"
                  />
                </div>
                {price && cost && (
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Margin</span>
                      <span className="font-medium" data-testid="margin-display">
                        ${(parseFloat(price) - parseFloat(cost)).toFixed(2)} (
                        {(((parseFloat(price) - parseFloat(cost)) / parseFloat(price)) * 100).toFixed(0)}%)
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Button
              className="w-full"
              size="lg"
              disabled={!imageFile || !price}
              onClick={handleStartGeneration}
              data-testid="button-generate"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Brand & Store
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {step === "generating" && (
        <Card className="max-w-lg mx-auto">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="relative mb-8">
              <div className="h-24 w-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                <Sparkles className="h-12 w-12 text-primary animate-pulse" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-32 w-32 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              </div>
            </div>
            <h2 className="text-xl font-bold mb-2" data-testid="generating-title">
              AI is working its magic
            </h2>
            <p className="text-muted-foreground mb-6" data-testid="generating-step">
              {generationProgress.step || "Starting generation..."}
            </p>
            <Progress value={generationProgress.percentage} className="h-2" />
            <p className="text-sm text-muted-foreground mt-2">
              {generationProgress.percentage}% complete
            </p>
          </CardContent>
        </Card>
      )}

      {step === "review" && editedBrand && editedProduct && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Brand Identity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Brand Name</Label>
                  <Input
                    value={editedBrand.name}
                    onChange={(e) =>
                      setEditedBrand({ ...editedBrand, name: e.target.value })
                    }
                    data-testid="input-brand-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tagline</Label>
                  <Input
                    value={editedBrand.tagline}
                    onChange={(e) =>
                      setEditedBrand({ ...editedBrand, tagline: e.target.value })
                    }
                    data-testid="input-tagline"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Brand Story</Label>
                  <Textarea
                    value={editedBrand.brandStory}
                    onChange={(e) =>
                      setEditedBrand({ ...editedBrand, brandStory: e.target.value })
                    }
                    rows={4}
                    data-testid="input-brand-story"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Theme</Label>
                  <RadioGroup
                    value={editedBrand.theme}
                    onValueChange={(value) =>
                      setEditedBrand({ ...editedBrand, theme: value as Theme })
                    }
                    className="grid grid-cols-3 gap-2"
                  >
                    {themeOptions.map((theme) => (
                      <Label
                        key={theme.value}
                        htmlFor={theme.value}
                        className={`flex flex-col items-center p-3 rounded-lg border-2 cursor-pointer hover-elevate ${
                          editedBrand.theme === theme.value
                            ? "border-primary bg-primary/5"
                            : "border-transparent bg-muted"
                        }`}
                      >
                        <RadioGroupItem
                          value={theme.value}
                          id={theme.value}
                          className="sr-only"
                        />
                        <span className="font-medium text-sm">{theme.label}</span>
                      </Label>
                    ))}
                  </RadioGroup>
                </div>
                <div className="flex gap-4">
                  <div className="space-y-2 flex-1">
                    <Label>Primary Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={editedBrand.primaryColor}
                        onChange={(e) =>
                          setEditedBrand({ ...editedBrand, primaryColor: e.target.value })
                        }
                        className="w-12 h-9 p-1"
                        data-testid="input-primary-color"
                      />
                      <Input
                        value={editedBrand.primaryColor}
                        onChange={(e) =>
                          setEditedBrand({ ...editedBrand, primaryColor: e.target.value })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div className="space-y-2 flex-1">
                    <Label>Secondary Color</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={editedBrand.secondaryColor}
                        onChange={(e) =>
                          setEditedBrand({ ...editedBrand, secondaryColor: e.target.value })
                        }
                        className="w-12 h-9 p-1"
                        data-testid="input-secondary-color"
                      />
                      <Input
                        value={editedBrand.secondaryColor}
                        onChange={(e) =>
                          setEditedBrand({ ...editedBrand, secondaryColor: e.target.value })
                        }
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Product Content
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Product Name</Label>
                  <Input
                    value={editedProduct.name}
                    onChange={(e) =>
                      setEditedProduct({ ...editedProduct, name: e.target.value })
                    }
                    data-testid="input-product-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={editedProduct.description}
                    onChange={(e) =>
                      setEditedProduct({ ...editedProduct, description: e.target.value })
                    }
                    rows={4}
                    data-testid="input-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Features</Label>
                  <div className="space-y-2">
                    {editedProduct.features.map((feature, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={feature}
                          onChange={(e) => {
                            const newFeatures = [...editedProduct.features];
                            newFeatures[index] = e.target.value;
                            setEditedProduct({ ...editedProduct, features: newFeatures });
                          }}
                          data-testid={`input-feature-${index}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const newFeatures = editedProduct.features.filter((_, i) => i !== index);
                            setEditedProduct({ ...editedProduct, features: newFeatures });
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input
                    value={editedProduct.category}
                    onChange={(e) =>
                      setEditedProduct({ ...editedProduct, category: e.target.value })
                    }
                    data-testid="input-category"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Store Preview</CardTitle>
                <CardDescription>
                  How your storefront will look
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className="rounded-lg overflow-hidden border"
                  style={{
                    backgroundColor:
                      editedBrand.theme === "luxury"
                        ? "#1a1a2e"
                        : editedBrand.theme === "playful"
                        ? "#fef3c7"
                        : "#ffffff",
                  }}
                >
                  <div
                    className="h-12 flex items-center px-4"
                    style={{ backgroundColor: editedBrand.primaryColor }}
                  >
                    <span className="text-white font-bold text-sm">
                      {editedBrand.name}
                    </span>
                  </div>
                  <div className="p-4">
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Product"
                        className="w-full aspect-video object-cover rounded-lg mb-4"
                      />
                    )}
                    <h3
                      className="font-bold text-lg mb-1"
                      style={{
                        color:
                          editedBrand.theme === "luxury" ? "#ffffff" : "#1a1a1a",
                        fontFamily:
                          editedBrand.theme === "luxury"
                            ? "serif"
                            : editedBrand.theme === "playful"
                            ? "system-ui"
                            : "sans-serif",
                      }}
                    >
                      {editedProduct.name}
                    </h3>
                    <p
                      className="text-sm mb-3 line-clamp-2"
                      style={{
                        color:
                          editedBrand.theme === "luxury" ? "#a0a0a0" : "#666666",
                      }}
                    >
                      {editedProduct.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xl font-bold"
                        style={{ color: editedBrand.primaryColor }}
                      >
                        ${price}
                      </span>
                      <Button
                        size="sm"
                        style={{
                          backgroundColor: editedBrand.primaryColor,
                          borderRadius:
                            editedBrand.theme === "playful" ? "9999px" : "6px",
                        }}
                      >
                        Buy Now
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setStep("upload")}
                className="flex-1"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Button
                onClick={handleLaunchStore}
                className="flex-1"
                data-testid="button-launch"
              >
                Launch Store
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === "launching" && (
        <Card className="max-w-lg mx-auto">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="h-24 w-24 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-8">
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
            </div>
            <h2 className="text-xl font-bold mb-2" data-testid="launching-title">
              Launching Your Store
            </h2>
            <p className="text-muted-foreground">
              Setting up your storefront and making it live...
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
