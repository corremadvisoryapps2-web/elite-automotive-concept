import "server-only";
import sharp from "sharp";

/** Turns the plain green behind a car into transparency and trims the edges. Returns null when there was no such background. */
export async function cutOut(image: Buffer): Promise<Buffer | null> {
  const { data, info } = await sharp(image).resize({ width: 1100, withoutEnlargement: true }).removeAlpha().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let clear = 0;
  for (let i = 0; i < data.length; i += 4) {
    const other = Math.max(data[i], data[i + 2]), extra = data[i + 1] - other;
    if (extra <= 24) continue;
    // Strong green is background, a little green is an edge or a reflection of it.
    const alpha = data[i + 1] > 90 ? 1 - Math.min(1, (extra - 24) / 90) : 1;
    if (alpha < 0.05) clear++;
    data[i + 1] = other;
    data[i + 3] = Math.round(alpha * 255);
  }
  const share = clear / (info.width * info.height);
  if (share < 0.15 || share > 0.95) return null;
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 }).webp({ quality: 88 }).toBuffer();
}
