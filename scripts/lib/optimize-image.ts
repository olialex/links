import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export interface OptimizeImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  fit?: 'cover' | 'contain' | 'inside';
}

export interface OptimizeImageResult {
  outputPath: string;
  fileName: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalBytes: number;
}

export function toWebpFilename(inputName: string): string {
  const base = path.basename(inputName, path.extname(inputName));
  const clean = base
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'asset';
  return `${clean}.webp`;
}

export async function optimizeBufferToWebp(
  inputBuffer: Buffer,
  outputDir: string,
  desiredName: string,
  options: OptimizeImageOptions = {}
): Promise<OptimizeImageResult> {
  const {
    maxWidth = 256,
    maxHeight = 256,
    quality = 86,
    fit = 'cover',
  } = options;

  await fs.mkdir(outputDir, { recursive: true });
  const fileName = toWebpFilename(desiredName);
  const outputPath = path.join(outputDir, fileName);

  const info = await sharp(inputBuffer)
    .rotate()
    .resize(maxWidth, maxHeight, {
      fit,
      withoutEnlargement: true,
    })
    .webp({
      quality,
      effort: 6,
      alphaQuality: 90,
    })
    .toFile(outputPath);

  return {
    outputPath,
    fileName,
    width: info.width,
    height: info.height,
    sizeBytes: info.size,
    originalBytes: inputBuffer.byteLength,
  };
}

export async function optimizeFileToWebp(
  inputFilePath: string,
  outputDir: string,
  desiredName?: string,
  options: OptimizeImageOptions = {}
): Promise<OptimizeImageResult> {
  const buffer = await fs.readFile(inputFilePath);
  const targetName = desiredName || path.basename(inputFilePath);
  return optimizeBufferToWebp(buffer, outputDir, targetName, options);
}
