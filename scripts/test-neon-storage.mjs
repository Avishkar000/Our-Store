import { existsSync } from "node:fs";
import dotenv from "dotenv";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

// Neon env pull writes to .env when present, otherwise .env.local.
const envPath = existsSync(".env") ? ".env" : ".env.local";
dotenv.config({ path: envPath });

const bucket = "uploads";
const requiredEnv = [
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);
if (missingEnv.length) {
  throw new Error(
    `Missing Neon Object Storage variables in ${envPath}: ${missingEnv.join(", ")}. Run 'neon deploy' or 'neon env pull' first.`,
  );
}

const files = new Files({ adapter: neon({ bucket }) });
const stamp = new Date().toISOString().replaceAll(/[:.]/g, "-");
const key = `smoke-tests/verification-${stamp}.txt`;
const expected = [
  "Neon Object Storage smoke test",
  "Project: falling-river-73408782",
  "Branch: production",
  "Bucket: uploads",
  `Created: ${new Date().toISOString()}`,
  "Purpose: verify upload, listing, and read-back.",
].join("\n") + "\n";

await files.upload(key, expected, { contentType: "text/plain" });
console.log(`UPLOAD_OK bucket=${bucket} key=${key}`);

const listing = await files.list({ prefix: "smoke-tests/" });
const listingText = JSON.stringify(listing);
if (!listingText.includes(key)) {
  throw new Error(`LIST_FAILED: ${key} was not found in the bucket listing.`);
}
console.log(`LIST_OK key=${key}`);

const downloaded = await files.download(key);
const actual = new TextDecoder().decode(
  new Uint8Array(await downloaded.arrayBuffer()),
);
if (actual !== expected) {
  throw new Error("READBACK_FAILED: downloaded contents did not match the uploaded text.");
}
console.log("READBACK_OK");
console.log("----- FILE CONTENTS BEGIN -----");
process.stdout.write(actual);
console.log("----- FILE CONTENTS END -----");
