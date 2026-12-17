import "server-only";
import { S3Client } from "@aws-sdk/client-s3";

/** Neon Object Storage bucket declared in neon.ts. Private: files are served through /img. */
export const BUCKET = "uploads";
export const hasStorage = Boolean(process.env.AWS_ENDPOINT_URL_S3 && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

const g = globalThis as unknown as { __s3?: S3Client };

/** Endpoint, region and credentials come from the injected AWS_* env vars. Neon needs path-style addressing. */
export function s3(): S3Client {
  return (g.__s3 ??= new S3Client({ forcePathStyle: true }));
}

/** Only these key prefixes may be uploaded to or served from /img. */
export const KEY_PREFIXES = ["bands/", "albums/"] as const;
export const validKey = (key: string) =>
  KEY_PREFIXES.some((p) => key.startsWith(p)) && !key.includes("..") && /^[a-z0-9/_.-]+$/i.test(key) && key.length < 200;
