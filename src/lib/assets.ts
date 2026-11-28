import type { ImageMetadata } from 'astro';

const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{webp,png,jpg,jpeg,avif}',
  { eager: true }
);

export function resolveImageAsset(fileName: string | undefined): ImageMetadata | null {
  if (!fileName) return null;
  const clean = fileName.trim().replace(/^\/+/, '');
  if (!clean) return null;

  for (const [assetPath, mod] of Object.entries(imageModules)) {
    if (
      assetPath.endsWith(`/${clean}`) ||
      assetPath === `/${clean}` ||
      assetPath.endsWith(`/src/assets/icons/${clean}`) ||
      assetPath.endsWith(`/src/assets/cards/${clean}`) ||
      assetPath.endsWith(`/src/assets/slider/${clean}`) ||
      assetPath.endsWith(`/src/assets/hero-bg/${clean}`) ||
      assetPath.endsWith(`/src/assets/images/${clean}`)
    ) {
      return mod.default;
    }
  }
  return null;
}
