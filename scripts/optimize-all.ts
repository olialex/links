import fs from 'node:fs/promises';
import path from 'node:path';
import { optimizeFileToWebp } from './lib/optimize-image';

const ROOT = process.cwd();
const RAW_IMAGES_DIR = path.join(ROOT, 'src/assets/images');
const ICONS_OUT_DIR = path.join(ROOT, 'src/assets/icons');
const CARDS_OUT_DIR = path.join(ROOT, 'src/assets/cards');
const SLIDER_OUT_DIR = path.join(ROOT, 'src/assets/slider');
const HERO_BG_OUT_DIR = path.join(ROOT, 'src/assets/hero-bg');
const AVATARS_OUT_DIR = path.join(ROOT, 'src/assets/images');

async function run() {
  let entries: string[] = [];
  try {
    entries = await fs.readdir(RAW_IMAGES_DIR);
  } catch {
    console.log('No se encontró src/assets/images.');
    return;
  }

  for (const entry of entries) {
    if (!/\.(jpe?g|png|avif)$/i.test(entry)) continue;
    const fullPath = path.join(RAW_IMAGES_DIR, entry);

    if (entry.startsWith('hero_creator_avatar')) {
      const res = await optimizeFileToWebp(fullPath, AVATARS_OUT_DIR, 'hero-avatar.webp', {
        maxWidth: 640,
        maxHeight: 640,
        quality: 88,
        fit: 'cover',
      });
      console.log(`Avatar WebP optimizado: ${res.fileName} (${res.sizeBytes} bytes)`);
    } else if (entry.startsWith('icon_prism_studio')) {
      const res = await optimizeFileToWebp(fullPath, ICONS_OUT_DIR, 'prism-studio.webp', {
        maxWidth: 256,
        maxHeight: 256,
        quality: 86,
        fit: 'cover',
      });
      console.log(`Icono WebP optimizado: ${res.fileName} (${res.sizeBytes} bytes)`);
    } else if (entry.startsWith('icon_spatial_grid')) {
      const res = await optimizeFileToWebp(fullPath, ICONS_OUT_DIR, 'spatial-grid.webp', {
        maxWidth: 256,
        maxHeight: 256,
        quality: 86,
        fit: 'cover',
      });
      console.log(`Icono WebP optimizado: ${res.fileName} (${res.sizeBytes} bytes)`);
    } else if (entry.startsWith('card_bg_prism')) {
      const res = await optimizeFileToWebp(fullPath, CARDS_OUT_DIR, 'prism-bg.webp', {
        maxWidth: 1200,
        maxHeight: 900,
        quality: 84,
        fit: 'cover',
      });
      await optimizeFileToWebp(fullPath, HERO_BG_OUT_DIR, 'hero-bg-1.webp', {
        maxWidth: 1200,
        maxHeight: 900,
        quality: 82,
        fit: 'cover',
      });
      console.log(`Fondo card + hero-bg-1 WebP optimizado: ${res.fileName}`);
    } else if (entry.startsWith('card_bg_bento')) {
      const res = await optimizeFileToWebp(fullPath, CARDS_OUT_DIR, 'bento-bg.webp', {
        maxWidth: 1000,
        maxHeight: 750,
        quality: 84,
        fit: 'cover',
      });
      console.log(`Fondo card WebP optimizado: ${res.fileName} (${res.sizeBytes} bytes)`);
    } else if (entry.startsWith('card_bg_notes')) {
      const res = await optimizeFileToWebp(fullPath, CARDS_OUT_DIR, 'notes-bg.webp', {
        maxWidth: 1000,
        maxHeight: 750,
        quality: 84,
        fit: 'cover',
      });
      console.log(`Fondo card WebP optimizado: ${res.fileName} (${res.sizeBytes} bytes)`);
    } else if (entry.startsWith('slider_photo_one')) {
      const res = await optimizeFileToWebp(fullPath, SLIDER_OUT_DIR, 'studio-arch.webp', {
        maxWidth: 900,
        maxHeight: 1200,
        quality: 84,
        fit: 'cover',
      });
      await optimizeFileToWebp(fullPath, HERO_BG_OUT_DIR, 'hero-bg-2.webp', {
        maxWidth: 1200,
        maxHeight: 900,
        quality: 82,
        fit: 'cover',
      });
      console.log(`Slide + hero-bg-2 WebP optimizado: ${res.fileName}`);
    } else if (entry.startsWith('slider_photo_two')) {
      const res = await optimizeFileToWebp(fullPath, SLIDER_OUT_DIR, 'studio-desk.webp', {
        maxWidth: 900,
        maxHeight: 1200,
        quality: 84,
        fit: 'cover',
      });
      await optimizeFileToWebp(fullPath, HERO_BG_OUT_DIR, 'hero-bg-3.webp', {
        maxWidth: 1200,
        maxHeight: 900,
        quality: 82,
        fit: 'cover',
      });
      console.log(`Slide + hero-bg-3 WebP optimizado: ${res.fileName}`);
    } else if (entry.startsWith('slider_photo_three')) {
      const res = await optimizeFileToWebp(fullPath, SLIDER_OUT_DIR, 'glass-form.webp', {
        maxWidth: 960,
        maxHeight: 960,
        quality: 84,
        fit: 'cover',
      });
      console.log(`Slide WebP optimizado: ${res.fileName} (${res.sizeBytes} bytes)`);
    }
  }
}

run().catch((err) => {
  console.error('Error optimizando imágenes:', err);
  process.exit(1);
});
