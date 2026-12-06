import { readdirSync } from "node:fs";
import path from "node:path";

const EXTENSIONS = new Set([".png", ".webp", ".jpg", ".jpeg"]);

export function getFlashcardImages(scene: string | undefined): Record<string, string> {
  if (!scene) return {};
  const folder = path.join(process.cwd(), "public", "images", "flashcards", scene);
  try {
    const images: Record<string, string> = {};
    for (const file of readdirSync(folder)) {
      const ext = path.extname(file).toLowerCase();
      if (!EXTENSIONS.has(ext)) continue;
      images[path.basename(file, ext).toLowerCase()] = `/images/flashcards/${scene}/${file}`;
    }
    return images;
  } catch {
    return {};
  }
}
