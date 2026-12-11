// Product photos and videos listed under "media" in products.json.
// Photos and video posters live in src/assets/products/ (Astro resizes them and serves WebP/AVIF).
// Videos live in public/media/ as H.264 MP4 with no audio and no location metadata.

import type { ImageMetadata } from 'astro';
import { withBase } from './paths';

export interface PhotoItem { type: 'photo'; file: string; alt: string }
export interface VideoItem { type: 'video'; file: string; poster: string; alt: string }
export type MediaItem = PhotoItem | VideoItem;

const images = import.meta.glob<{ default: ImageMetadata }>('../assets/products/*.{jpg,jpeg,png,webp}', { eager: true });

/** A photo from src/assets/products/ by file name. Fails the build if the file is missing. */
export function productImage(file: string): ImageMetadata {
  const found = images[`../assets/products/${file}`];
  if (!found) throw new Error(`products.json names a photo that is not in src/assets/products/: ${file}`);
  return found.default;
}

/** A video file in public/media/, with the GitHub Pages subfolder added. */
export const videoSrc = (file: string): string => withBase(`/media/${file}`);

/** The product's media list, empty when it has none yet. */
export const mediaOf = (p: { media?: unknown }): MediaItem[] => (Array.isArray(p.media) ? (p.media as MediaItem[]) : []);

/** The first photo, used on the product list and in search results. */
export const firstPhoto = (p: { media?: unknown }): PhotoItem | undefined =>
  mediaOf(p).find((m): m is PhotoItem => m.type === 'photo');
