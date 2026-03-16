import { uploadBufferToStorage } from "./imageStorage";
import { storage } from "./storage";

export async function generateAdditionalImages(
  productId: string,
  productName: string,
  productDescription: string,
  category: string,
  originalImageBuffer?: Buffer
): Promise<void> {
  console.log(`[ImageGen] Starting additional image generation for product: ${productName}`);
  
  if (!originalImageBuffer) {
    console.log("[ImageGen] No original image buffer, skipping generation");
    return;
  }

  try {
    const safeName = productName.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30);
    const contentType = detectContentType(originalImageBuffer);
    
    const imageNames = [
      `${safeName}-hero`,
      `${safeName}-lifestyle`,
      `${safeName}-detail`,
      `${safeName}-flatlay`,
    ];

    const urls: string[] = [];
    for (const name of imageNames) {
      try {
        const url = await uploadBufferToStorage(originalImageBuffer, name, contentType);
        urls.push(url);
        console.log(`[ImageGen] Uploaded variant: ${url}`);
      } catch (err) {
        console.error(`[ImageGen] Failed to upload ${name}:`, err);
      }
    }

    if (urls.length > 0) {
      await storage.updateProduct(productId, {
        additionalImages: urls,
      } as any);
      console.log(`[ImageGen] Set ${urls.length} additional images for ${productName}`);
    }
  } catch (error) {
    console.error(`[ImageGen] Error generating images for ${productName}:`, error);
  }
}

function detectContentType(buffer: Buffer): string {
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return "image/png";
  if (buffer[0] === 0xFF && buffer[1] === 0xD8) return "image/jpeg";
  return "image/jpeg";
}
