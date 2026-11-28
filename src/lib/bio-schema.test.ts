import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidHexColor,
  isValidHref,
  MAX_HERO_BG_SLIDES,
  normalizeBioConfig,
  sanitizeSvgMarkup,
  serializeBioConfigJs,
  validateBioConfig,
} from './bio-schema';
import { bioConfig } from '../data/bio.config.js';

test('default bioConfig from bio.config.js passes schema validation', () => {
  const result = validateBioConfig(bioConfig);
  assert.equal(result.valid, true, result.errors.join('; '));
});

test('all default cards and sliders occupy 2 columns', () => {
  for (const item of bioConfig.items) {
    if (item.type === 'card' || item.type === 'slider') {
      assert.equal(item.colSpan, 2, `${item.id} (${item.type}) must have colSpan 2`);
    }
  }
});

test('colSpan accepts 1, 2, 3, and 4 for desktop 4-column layout', () => {
  const updated = structuredClone(bioConfig);
  const firstCardIdx = updated.items.findIndex((i) => i.type === 'card');
  const firstPillIdx = updated.items.findIndex((i) => i.type === 'pill');
  updated.items[firstCardIdx].colSpan = 4;
  updated.items[firstPillIdx].colSpan = 3;
  assert.equal(validateBioConfig(updated).valid, true);
  // @ts-expect-error testing out-of-range colSpan
  updated.items[firstPillIdx].colSpan = 5;
  assert.equal(validateBioConfig(updated).valid, false);
});

test('separator item validates with H2 title only and normalizes to full-width span', () => {
  const updated = structuredClone(bioConfig);
  updated.items.push({
    id: 'nueva-seccion',
    type: 'separator',
    title: 'Recursos',
    href: '',
    colSpan: 1,
    rowSpan: 1,
    accent: 'blue-cyan',
    iconKind: 'svg',
  });
  assert.equal(validateBioConfig(updated).valid, true);
  const normalized = normalizeBioConfig(updated);
  const sep = normalized.items.find((i) => i.id === 'nueva-seccion');
  assert.equal(sep?.type, 'separator');
  assert.equal(sep?.colSpan, 4);
});

test('youtube item requires valid YouTube URL or ID and site.cloudflareBeaconToken validates token format', () => {
  const updated = structuredClone(bioConfig);
  updated.site.cloudflareBeaconToken = 'bad token with spaces';
  assert.equal(validateBioConfig(updated).valid, false);
  updated.site.cloudflareBeaconToken = 'a1b2c3d4e5f6g7h8';
  assert.equal(validateBioConfig(updated).valid, true);

  updated.items.push({
    id: 'yt-invalid',
    type: 'youtube',
    title: 'Video demo',
    href: '#',
    colSpan: 2,
    rowSpan: 1,
    accent: 'google-ai',
    iconKind: 'svg',
    youtubeUrl: 'https://vimeo.com/123',
  });
  assert.equal(validateBioConfig(updated).valid, false);
  updated.items[updated.items.length - 1].youtubeUrl = 'https://youtu.be/aqz-KE-bpKQ';
  assert.equal(validateBioConfig(updated).valid, true);
});

test('hero.backgroundSlides rejects more than 3 slides', () => {
  const broken = structuredClone(bioConfig);
  broken.hero.backgroundSlides.push({
    id: 'extra-4',
    imageAsset: 'hero-bg-1.webp',
    alt: 'Extra',
  });
  assert.equal(broken.hero.backgroundSlides.length, MAX_HERO_BG_SLIDES + 1);
  const result = validateBioConfig(broken);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('backgroundSlides')));
});

test('isValidHref validates web, mailto, relative, and rejects javascript:', () => {
  assert.equal(isValidHref('https://example.com'), true);
  assert.equal(isValidHref('mailto:test@example.com'), true);
  assert.equal(isValidHref('/about'), true);
  assert.equal(isValidHref('javascript:alert(1)'), false);
  assert.equal(isValidHref(''), false);
});

test('isValidHexColor validates hex theme variables', () => {
  assert.equal(isValidHexColor('#07080d'), true);
  assert.equal(isValidHexColor('#fff'), true);
  assert.equal(isValidHexColor('not-a-color'), false);
});

test('sanitizeSvgMarkup strips scripts and event handlers', () => {
  const dirty =
    '<svg viewBox="0 0 24 24" onload="alert(1)"><script>evil()</script><path d="M0 0" onclick="hack()"/></svg>';
  const clean = sanitizeSvgMarkup(dirty);
  assert.equal(clean.includes('<script'), false);
  assert.equal(clean.includes('onload='), false);
  assert.equal(clean.includes('onclick='), false);
  assert.equal(clean.startsWith('<svg'), true);
});

test('card button without backgroundImageAsset fails validation', () => {
  const broken = structuredClone(bioConfig);
  const cardIdx = broken.items.findIndex((i) => i.type === 'card');
  broken.items[cardIdx].backgroundImageAsset = '';
  const result = validateBioConfig(broken);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('backgroundImageAsset')));
});

test('slider item enforces 3:4 or 1:1 aspectRatio and requires slides + buttonLabel', () => {
  const broken = structuredClone(bioConfig);
  const sliderIdx = broken.items.findIndex((i) => i.type === 'slider');
  // @ts-expect-error testing invalid aspectRatio
  broken.items[sliderIdx].aspectRatio = '16:9';
  broken.items[sliderIdx].slides = [];
  const result = validateBioConfig(broken);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('aspectRatio')));
  assert.ok(result.errors.some((e) => e.includes('slides')));
});

test('serializeBioConfigJs outputs clean JavaScript module with JSDoc typing', () => {
  const normalized = normalizeBioConfig(bioConfig);
  const jsSource = serializeBioConfigJs(normalized);
  assert.ok(jsSource.includes("@type {import('../lib/bio-schema').BioConfig}"));
  assert.ok(jsSource.includes('export const bioConfig ='));
  assert.ok(jsSource.includes(normalized.hero.name));
});
