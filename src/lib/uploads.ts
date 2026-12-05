import "server-only";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { randomToken } from "./password";

export const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "./uploads");
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

/** Validates, re-encodes (strips metadata) and stores an uploaded image. Returns a public /media URL. */
export async function saveImage(file: File, folder: "products" | "content" | "categories") {
  if (!ALLOWED.has(file.type)) throw new Error("Alleen JPG, PNG, WebP of AVIF afbeeldingen zijn toegestaan.");
  if (file.size > MAX_BYTES) throw new Error("Afbeelding is groter dan 10 MB.");
  const input = Buffer.from(await file.arrayBuffer());
  const img = sharp(input, { limitInputPixels: 50_000_000 }).rotate();
  const meta = await img.metadata();
  if (!meta.width || !meta.height) throw new Error("Ongeldige afbeelding.");
  const { data, info } = await img
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 })
    .toBuffer({ resolveWithObject: true });
  const name = `${Date.now().toString(36)}-${randomToken(6)}.webp`;
  const dir = path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), data);
  return { url: `/media/${folder}/${name}`, width: info.width, height: info.height };
}

/** Deletes a previously uploaded file (only paths under /media/). */
export async function deleteUpload(url: string) {
  if (!url.startsWith("/media/")) return;
  const file = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, url.slice("/media/".length));
  if (!file.startsWith(UPLOAD_DIR + path.sep)) return;
  await unlink(file).catch(() => {});
}
