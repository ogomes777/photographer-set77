import sharp, { type Metadata } from 'sharp';
import { sha256 } from '../crypto.ts';

export const MAX_UPLOAD_BYTES = 40 * 1024 * 1024;
const MAX_PIXELS = 120_000_000;
const PREVIEW_EDGE = 1600;

const FORMAT_MIME: Record<string, 'image/jpeg' | 'image/png' | 'image/webp' | 'image/tiff'> = {
  jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', tiff: 'image/tiff',
};
const MIME_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/tiff': 'tif' } as const;

export interface Processed {
  sha256: Buffer;
  mime: keyof typeof MIME_EXT;
  ext: string;
  width: number;
  height: number;
  takenAt: Date | null;
  preview: Buffer;
  delivery: Buffer;
  deliveryMime: 'image/jpeg' | 'image/png';
}

export class MediaError extends Error {}

/** Validates by decoding (real format, not the declared MIME), builds a watermarked preview
 *  and a delivery file without EXIF/GPS/serial metadata. The master is kept untouched. */
export async function processUpload(input: Buffer): Promise<Processed> {
  if (input.length === 0 || input.length > MAX_UPLOAD_BYTES) throw new MediaError('tamanho inválido');
  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata();
  } catch {
    throw new MediaError('arquivo não é uma imagem suportada');
  }
  const mime = meta.format ? FORMAT_MIME[meta.format] : undefined;
  if (!mime || !meta.width || !meta.height) throw new MediaError('formato não suportado');
  const swap = (meta.orientation ?? 1) >= 5;
  const width = swap ? meta.height : meta.width;
  const height = swap ? meta.width : meta.height;

  const base = () => sharp(input, { limitInputPixels: MAX_PIXELS }).rotate(); // applies EXIF orientation
  const pw = width >= height ? PREVIEW_EDGE : Math.round((PREVIEW_EDGE * width) / height);
  const ph = width >= height ? Math.round((PREVIEW_EDGE * height) / width) : PREVIEW_EDGE;
  const fit = { width: Math.min(pw, width), height: Math.min(ph, height) };
  const preview = await base()
    .resize({ ...fit, fit: 'inside' })
    .composite([{ input: watermark(fit.width, fit.height), top: 0, left: 0 }])
    .jpeg({ quality: 72, mozjpeg: true })
    .toBuffer(); // sharp drops all metadata unless asked to keep it

  const deliveryMime = mime === 'image/png' ? 'image/png' : 'image/jpeg';
  const delivery = deliveryMime === 'image/png'
    ? await base().png({ compressionLevel: 9 }).toBuffer()
    : await base().keepIccProfile().jpeg({ quality: 95, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();

  return {
    sha256: sha256(input), mime, ext: MIME_EXT[mime], width, height,
    takenAt: exifDate(meta.exif), preview, delivery, deliveryMime,
  };
}

function watermark(w: number, h: number): Buffer {
  const size = Math.max(14, Math.round(Math.min(w, h) / 22));
  const step = size * 9;
  let rows = '';
  for (let y = -h; y < h * 2; y += size * 4) {
    for (let x = -w; x < w * 2; x += step) {
      rows += `<text x="${x}" y="${y}">PHOTOGRAPHER SET · PRÉVIA</text>`;
    }
  }
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <g transform="rotate(-24 ${w / 2} ${h / 2})" font-family="sans-serif" font-size="${size}" letter-spacing="${size * 0.2}"
       fill="#ffffff" fill-opacity="0.22" stroke="#000000" stroke-opacity="0.12" stroke-width="1">${rows}</g></svg>`);
}

/** Minimal DateTimeOriginal reader: scans the EXIF block for "YYYY:MM:DD HH:MM:SS". */
function exifDate(exif: Buffer | undefined): Date | null {
  if (!exif) return null;
  const m = /(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(exif.toString('latin1'));
  if (!m) return null;
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}`);
  return Number.isNaN(d.getTime()) || d.getFullYear() < 1990 ? null : d;
}
