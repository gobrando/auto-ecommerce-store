import { objectStorageClient } from "./replit_integrations/object_storage/objectStorage";
import { readFileSync } from "fs";
import { db } from "./db";
import { products } from "@shared/schema";
import { eq } from "drizzle-orm";

function getPublicBucketPath(): { bucketName: string; publicDir: string } {
  const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
  const paths = pathsStr.split(",").map(p => p.trim()).filter(p => p.length > 0);
  if (paths.length === 0) throw new Error("PUBLIC_OBJECT_SEARCH_PATHS not set");
  const fullPath = paths[0];
  const parts = fullPath.startsWith("/") ? fullPath.slice(1).split("/") : fullPath.split("/");
  return { bucketName: parts[0], publicDir: parts.slice(1).join("/") };
}

async function uploadFile(localPath: string, remoteName: string): Promise<string> {
  const { bucketName, publicDir } = getPublicBucketPath();
  const buffer = readFileSync(localPath);
  const objectName = `${publicDir}/products/${remoteName}`;
  
  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);
  
  await file.save(buffer, {
    contentType: "image/png",
    metadata: {
      metadata: {
        "custom:aclPolicy": JSON.stringify({ owner: "system", visibility: "public" }),
      },
    },
  });
  
  return `https://storage.googleapis.com/${bucketName}/${objectName}`;
}

async function uploadBase64Image(base64Data: string, remoteName: string): Promise<string> {
  const { bucketName, publicDir } = getPublicBucketPath();
  
  let buffer: Buffer;
  let ext = "jpg";
  if (base64Data.startsWith("data:")) {
    const matches = base64Data.match(/^data:([^;]+);base64,(.+)$/);
    if (matches) {
      ext = matches[1].includes("png") ? "png" : "jpg";
      buffer = Buffer.from(matches[2], "base64");
    } else {
      buffer = Buffer.from(base64Data, "base64");
    }
  } else {
    buffer = Buffer.from(base64Data, "base64");
  }

  const objectName = `${publicDir}/products/${remoteName}.${ext}`;
  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);
  
  await file.save(buffer, {
    contentType: ext === "png" ? "image/png" : "image/jpeg",
    metadata: {
      metadata: {
        "custom:aclPolicy": JSON.stringify({ owner: "system", visibility: "public" }),
      },
    },
  });
  
  return `https://storage.googleapis.com/${bucketName}/${objectName}`;
}

async function main() {
  console.log("Starting product image upload...");

  const lighterImages = [
    { local: "generated_images/lighter_hero.png", name: "lighter-hero.png" },
    { local: "generated_images/lighter_lifestyle.png", name: "lighter-lifestyle.png" },
    { local: "generated_images/lighter_flatlay.png", name: "lighter-flatlay.png" },
    { local: "generated_images/lighter_detail.png", name: "lighter-detail.png" },
  ];

  const trayImages = [
    { local: "generated_images/tray_hero.png", name: "tray-hero.png" },
    { local: "generated_images/tray_flatlay.png", name: "tray-flatlay.png" },
    { local: "generated_images/tray_lifestyle.png", name: "tray-lifestyle.png" },
    { local: "generated_images/tray_detail.png", name: "tray-detail.png" },
  ];

  const allProducts = await db.select().from(products);
  
  for (const product of allProducts) {
    console.log(`\nProcessing: ${product.name} (${product.id})`);
    
    let mainImageUrl = product.imageUrl;
    
    if (product.imageUrl && product.imageUrl.startsWith("data:")) {
      console.log("  Uploading original base64 image to storage...");
      const safeName = product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30);
      mainImageUrl = await uploadBase64Image(product.imageUrl, `${safeName}-original`);
      console.log(`  Uploaded original: ${mainImageUrl}`);
    }
    
    const isLighter = product.name.toLowerCase().includes("lighter");
    const imageSets = isLighter ? lighterImages : trayImages;
    
    const additionalUrls: string[] = [];
    for (const img of imageSets) {
      console.log(`  Uploading ${img.name}...`);
      const url = await uploadFile(img.local, img.name);
      additionalUrls.push(url);
      console.log(`  Uploaded: ${url}`);
    }
    
    await db.update(products)
      .set({
        imageUrl: mainImageUrl,
        additionalImages: additionalUrls,
      } as any)
      .where(eq(products.id, product.id));
    
    console.log(`  Updated product with ${additionalUrls.length} additional images`);
  }

  console.log("\nAll product images uploaded successfully!");
  process.exit(0);
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
