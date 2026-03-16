import { objectStorageClient } from "./replit_integrations/object_storage/objectStorage";
import { randomUUID } from "crypto";

function getPublicBucketPath(): { bucketName: string; publicDir: string } {
  const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
  const paths = pathsStr.split(",").map(p => p.trim()).filter(p => p.length > 0);
  
  if (paths.length === 0) {
    throw new Error("PUBLIC_OBJECT_SEARCH_PATHS not configured");
  }

  const fullPath = paths[0];
  const parts = fullPath.startsWith("/") ? fullPath.slice(1).split("/") : fullPath.split("/");
  const bucketName = parts[0];
  const publicDir = parts.slice(1).join("/");
  
  return { bucketName, publicDir };
}

function buildProxyUrl(objectName: string): string {
  const fileName = objectName.split("/").pop() || objectName;
  return `/api/images/${fileName}`;
}

export async function uploadBase64ToStorage(
  base64Data: string,
  fileName: string
): Promise<string> {
  const { bucketName, publicDir } = getPublicBucketPath();
  
  let buffer: Buffer;
  let contentType = "image/jpeg";
  
  if (base64Data.startsWith("data:")) {
    const matches = base64Data.match(/^data:([^;]+);base64,(.+)$/);
    if (matches) {
      contentType = matches[1];
      buffer = Buffer.from(matches[2], "base64");
    } else {
      buffer = Buffer.from(base64Data, "base64");
    }
  } else {
    buffer = Buffer.from(base64Data, "base64");
  }

  const ext = contentType.includes("png") ? "png" : "jpeg";
  const objectName = `${publicDir}/products/${fileName}-${randomUUID().slice(0, 8)}.${ext}`;
  
  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);
  
  await file.save(buffer, {
    contentType,
    metadata: {
      metadata: {
        "custom:aclPolicy": JSON.stringify({
          owner: "system",
          visibility: "public",
        }),
      },
    },
  });
  
  return buildProxyUrl(objectName);
}

export async function uploadBufferToStorage(
  buffer: Buffer,
  fileName: string,
  contentType: string = "image/png"
): Promise<string> {
  const { bucketName, publicDir } = getPublicBucketPath();
  
  const ext = contentType.includes("png") ? "png" : "jpeg";
  const objectName = `${publicDir}/products/${fileName}-${randomUUID().slice(0, 8)}.${ext}`;
  
  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);
  
  await file.save(buffer, {
    contentType,
    metadata: {
      metadata: {
        "custom:aclPolicy": JSON.stringify({
          owner: "system",
          visibility: "public",
        }),
      },
    },
  });

  return buildProxyUrl(objectName);
}

export async function uploadFileToPublicStorage(
  fileBuffer: Buffer,
  originalName: string,
  contentType: string
): Promise<string> {
  const { bucketName, publicDir } = getPublicBucketPath();
  
  const ext = originalName.split(".").pop() || "jpg";
  const safeName = originalName.replace(/[^a-zA-Z0-9.-]/g, "_").slice(0, 50);
  const objectName = `${publicDir}/products/${safeName}-${randomUUID().slice(0, 8)}.${ext}`;
  
  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);
  
  await file.save(fileBuffer, {
    contentType,
    metadata: {
      metadata: {
        "custom:aclPolicy": JSON.stringify({
          owner: "system",
          visibility: "public",
        }),
      },
    },
  });

  return buildProxyUrl(objectName);
}
