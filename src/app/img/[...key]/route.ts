import { GetObjectCommand } from "@aws-sdk/client-s3";
import { BUCKET, hasStorage, s3, validKey } from "@/lib/storage";

/**
 * Serves uploaded images from the private bucket. Keys are unique per upload
 * (a fresh uuid each time), so responses can be cached forever.
 */
export async function GET(_req: Request, ctx: RouteContext<"/img/[...key]">) {
  const key = (await ctx.params).key.join("/");
  if (!hasStorage || !validKey(key)) return new Response("Not found", { status: 404 });
  try {
    const obj = await s3().send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
    if (!obj.Body) return new Response("Not found", { status: 404 });
    return new Response(obj.Body.transformToWebStream(), {
      headers: {
        "Content-Type": obj.ContentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
