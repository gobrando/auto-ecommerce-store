import OpenAI from "openai";
import type { GeneratedBrand, GeneratedProduct, Theme } from "@shared/schema";
import pLimit from "p-limit";
import pRetry from "p-retry";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

// Helper function to check if error is rate limit or quota violation
function isRateLimitError(error: unknown): boolean {
  const errorMsg = (error as Error)?.message || String(error);
  return (
    errorMsg.includes("429") ||
    errorMsg.includes("RATELIMIT_EXCEEDED") ||
    errorMsg.toLowerCase().includes("quota") ||
    errorMsg.toLowerCase().includes("rate limit")
  );
}

export async function analyzeProductImage(imageBase64: string): Promise<{
  brand: GeneratedBrand;
  product: GeneratedProduct;
}> {
  console.log("Starting AI analysis, image size:", imageBase64.length, "bytes");
  
  // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
  const visionResponse = await pRetry(
    async () => {
      try {
        console.log("Making OpenAI API call...");
        const response = await openai.chat.completions.create({
          model: "gpt-5",
          messages: [
            {
              role: "system",
              content: `You are an expert e-commerce brand strategist and copywriter. Analyze product images and generate compelling brand concepts and product content.

Your task is to:
1. Identify what the product is
2. Create a unique brand identity around it
3. Write compelling product copy

Respond with a JSON object containing:
{
  "brand": {
    "name": "Creative brand name (1-2 words)",
    "tagline": "Catchy tagline (under 10 words)",
    "brandStory": "Compelling brand story (2-3 sentences)",
    "theme": "minimalist" | "luxury" | "playful",
    "primaryColor": "#hexcode",
    "secondaryColor": "#hexcode"
  },
  "product": {
    "name": "Product name",
    "description": "Compelling product description (2-3 sentences)",
    "features": ["Feature 1", "Feature 2", "Feature 3", "Feature 4"],
    "faqs": [
      {"question": "Common question?", "answer": "Helpful answer"},
      {"question": "Another question?", "answer": "Another answer"}
    ],
    "category": "Product category"
  }
}

Theme guidelines:
- minimalist: Clean, modern, photography-focused. Use neutral colors like whites, grays, blacks with a single accent color.
- luxury: Premium, elevated, sophisticated. Use deep, rich colors like navy, burgundy, gold, champagne.
- playful: Fun, energetic, youthful. Use bright, vibrant colors like coral, turquoise, purple, yellow.

Make the content persuasive and conversion-focused.`,
            },
            {
              role: "user",
              content: [
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${imageBase64}`,
                  },
                },
                {
                  type: "text",
                  text: "Analyze this product image and generate a complete brand concept and product content.",
                },
              ],
            },
          ],
          response_format: { type: "json_object" },
          max_completion_tokens: 8192,
        });
        console.log("OpenAI response received:", JSON.stringify(response.choices[0], null, 2));
        return response;
      } catch (error: unknown) {
        console.error("OpenAI API error:", error);
        if (isRateLimitError(error)) {
          console.log("Rate limit detected, will retry...");
          throw error;
        }
        // For non-rate-limit errors, abort retries
        const abortError = new Error((error as Error).message);
        (abortError as any).isAbortError = true;
        throw abortError;
      }
    },
    {
      retries: 5,
      minTimeout: 2000,
      maxTimeout: 32000,
      factor: 2,
      shouldRetry: (error: unknown) => !(error as any).isAbortError,
    }
  );

  const content = visionResponse.choices[0]?.message?.content;
  console.log("Extracted content:", content ? "content received" : "NO CONTENT");
  
  if (!content) {
    console.error("Full response object:", JSON.stringify(visionResponse, null, 2));
    throw new Error("No response from AI - empty content in response");
  }

  const parsed = JSON.parse(content);
  
  const brand: GeneratedBrand = {
    name: parsed.brand.name || "MyBrand",
    tagline: parsed.brand.tagline || "Quality you can trust",
    brandStory: parsed.brand.brandStory || "We create amazing products.",
    theme: (parsed.brand.theme as Theme) || "minimalist",
    primaryColor: parsed.brand.primaryColor || "#3B82F6",
    secondaryColor: parsed.brand.secondaryColor || "#1E40AF",
  };

  const product: GeneratedProduct = {
    name: parsed.product.name || "Product",
    description: parsed.product.description || "An amazing product for you.",
    features: parsed.product.features || [],
    faqs: parsed.product.faqs || [],
    category: parsed.product.category || "General",
  };

  return { brand, product };
}

export async function generateVariantContent(
  variantType: string,
  currentContent: string,
  brandContext: { name: string; tagline: string; theme: string }
): Promise<string> {
  // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
  const response = await pRetry(
    async () => {
      try {
        return await openai.chat.completions.create({
          model: "gpt-5-mini",
          messages: [
            {
              role: "system",
              content: `You are an A/B testing expert creating variant content for e-commerce optimization.
        
Brand context:
- Name: ${brandContext.name}
- Tagline: ${brandContext.tagline}
- Theme: ${brandContext.theme}

Generate an alternative ${variantType} that:
1. Maintains brand voice and consistency
2. Tests a different approach (emotion, urgency, benefits, etc.)
3. Is conversion-focused

Respond with ONLY the new content, no explanations.`,
            },
            {
              role: "user",
              content: `Current ${variantType}: "${currentContent}"

Generate an alternative version.`,
            },
          ],
          max_completion_tokens: 500,
        });
      } catch (error: unknown) {
        console.error("Variant generation error:", error);
        if (isRateLimitError(error)) {
          throw error;
        }
        // For non-rate-limit errors, abort retries
        const abortError = new Error((error as Error).message);
        (abortError as any).isAbortError = true;
        throw abortError;
      }
    },
    {
      retries: 5,
      minTimeout: 2000,
      maxTimeout: 32000,
      factor: 2,
      shouldRetry: (error: unknown) => !(error as any).isAbortError,
    }
  );

  return response.choices[0]?.message?.content?.trim() || currentContent;
}
