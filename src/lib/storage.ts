import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

let cachedFiles: Files | undefined;

function getUploads(): Files {
  if (cachedFiles) return cachedFiles;

  // Netlify reserves AWS_* names for its own runtime. Store Neon credentials
  // under NEON_STORAGE_* names and pass them explicitly to the Neon adapter.
  const endpoint = process.env.NEON_STORAGE_ENDPOINT;
  const region = process.env.NEON_STORAGE_REGION;
  const accessKeyId = process.env.NEON_STORAGE_ACCESS_KEY_ID;
  const secretAccessKey = process.env.NEON_STORAGE_SECRET_ACCESS_KEY;

  const missing = [
    ["NEON_STORAGE_ENDPOINT", endpoint],
    ["NEON_STORAGE_REGION", region],
    ["NEON_STORAGE_ACCESS_KEY_ID", accessKeyId],
    ["NEON_STORAGE_SECRET_ACCESS_KEY", secretAccessKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    throw new Error(`Missing Neon Object Storage environment variables: ${missing.join(", ")}`);
  }

  cachedFiles = new Files({
    adapter: neon({
      bucket: "uploads",
      endpoint,
      region,
      accessKeyId,
      secretAccessKey,
    }),
  });

  return cachedFiles;
}

/**
 * Upload a resized JPEG data URL to the private Neon Object Storage bucket.
 * The database stores only the returned object key, not the image bytes.
 */
export async function uploadProductImage(dataUrl: string): Promise<string> {
  const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    throw new Error("The product photo is not a valid JPEG image.");
  }

  const bytes = Buffer.from(match[1], "base64");
  if (bytes.length === 0 || bytes.length > 1_050_000) {
    throw new Error("The product photo is too large. Choose a smaller image.");
  }

  const key = `products/${crypto.randomUUID()}.jpg`;
  await getUploads().upload(key, bytes, { contentType: "image/jpeg" });
  return key;
}

/** Generate a short-lived URL for an object in the private bucket. */
export async function getProductImageUrl(key: string): Promise<string> {
  // Preserve compatibility with listings created before Object Storage integration.
  if (key.startsWith("data:image/")) return key;
  if (!key.startsWith("products/") || key.includes("..")) return "";

  try {
    return await getUploads().url(key, { expiresIn: 3600 });
  } catch (error) {
    console.error("Could not create product photo URL:", error);
    return "";
  }
}

/** Clean up an object if inserting its product row into PostgreSQL fails. */
export async function deleteProductImage(key: string): Promise<void> {
  if (!key.startsWith("products/") || key.includes("..")) return;
  try {
    await getUploads().delete(key);
  } catch (error) {
    console.error("Could not clean up unused product photo:", error);
  }
}
