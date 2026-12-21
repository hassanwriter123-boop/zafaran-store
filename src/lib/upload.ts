import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
export const MAX_IMAGE = 5 * 1024 * 1024;

/* يرفع الصورة على Vercel Blob إذا موجود BLOB_READ_WRITE_TOKEN، وإلا يحفظها محلياً (للتطوير فقط) */
export async function saveImage(file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("نوع الصورة لازم يكون JPG أو PNG أو WEBP");
  if (file.size > MAX_IMAGE) throw new Error("حجم الصورة أكبر من 5 ميغا");
  const name = `${randomUUID()}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`products/${name}`, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  if (process.env.NODE_ENV === "production" && process.env.VERCEL) {
    throw new Error("رفع الصور يحتاج BLOB_READ_WRITE_TOKEN على Vercel");
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
