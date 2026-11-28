import { extractYouTubeId } from './youtube';

export type ButtonType = 'pill' | 'card' | 'slider' | 'separator' | 'youtube';

export type AvailabilityTone = 'available' | 'busy' | 'offline' | 'custom';

export interface AvailabilityConfig {
  enabled: boolean;
  tone: AvailabilityTone;
  text: string;
}

export type BentoColSpan = 1 | 2 | 3 | 4;
export type BentoRowSpan = 1 | 2;
export type SliderAspectRatio = '3:4' | '1:1';

export type AccentTheme =
  | 'google-ai'
  | 'blue-cyan'
  | 'violet-rose'
  | 'emerald-cyan'
  | 'amber-coral';

export type IconKind = 'svg' | 'image';

export type BuiltinSvgKey =
  | 'sparkles'
  | 'code'
  | 'github'
  | 'youtube'
  | 'x'
  | 'linkedin'
  | 'instagram'
  | 'tiktok'
  | 'twitch'
  | 'discord'
  | 'globe'
  | 'mail'
  | 'calendar'
  | 'figma'
  | 'newsletter'
  | 'podcast'
  | 'terminal';

export interface HeroSocialItem {
  id: string;
  label: string;
  href: string;
  accent: AccentTheme;
  svgKey?: BuiltinSvgKey;
  svgMarkup?: string;
}

export interface HeroBgSlide {
  id: string;
  imageAsset: string;
  alt: string;
}

export interface SliderPhoto {
  id: string;
  imageAsset: string;
  alt: string;
  caption?: string;
}

export interface ThemeVariables {
  bgCanvas: string;
  surfaceCard: string;
  surfaceIcon: string;
  textPrimary: string;
  textSecondary: string;
}

export interface HeroConfig {
  name: string;
  handle: string;
  role: string;
  location: string;
  bio: string;
  avatarAsset: string;
  avatarAlt: string;
  availability?: AvailabilityConfig;
  backgroundSlides: HeroBgSlide[];
  socials: HeroSocialItem[];
}

export interface BentoItem {
  id: string;
  type: ButtonType;
  title: string;
  description?: string;
  href: string;
  colSpan: BentoColSpan;
  rowSpan: BentoRowSpan;
  accent: AccentTheme;
  iconKind: IconKind;
  svgKey?: BuiltinSvgKey;
  svgMarkup?: string;
  imageAsset?: string;
  backgroundImageAsset?: string;
  meta?: string;
  aspectRatio?: SliderAspectRatio;
  buttonLabel?: string;
  buttonHref?: string;
  slides?: SliderPhoto[];
  youtubeUrl?: string;
}

export interface SiteConfig {
  title: string;
  description: string;
  lang: string;
  url?: string;
  cloudflareBeaconToken?: string;
}

export interface FooterConfig {
  leftText: string;
  rightText: string;
}

export interface BioConfig {
  site: SiteConfig;
  theme: ThemeVariables;
  hero: HeroConfig;
  items: BentoItem[];
  footer: FooterConfig;
}

export const MAX_HERO_BG_SLIDES = 3;

export const AVAILABILITY_TONES: readonly AvailabilityTone[] = [
  'available',
  'busy',
  'offline',
  'custom',
] as const;

export function isValidBeaconToken(token: string): boolean {
  const trimmed = token.trim();
  if (!trimmed) return true;
  return /^[a-zA-Z0-9_-]{8,64}$/.test(trimmed);
}

export const ACCENT_THEMES: readonly AccentTheme[] = [
  'google-ai',
  'blue-cyan',
  'violet-rose',
  'emerald-cyan',
  'amber-coral',
] as const;

export const BUILTIN_SVG_KEYS: readonly BuiltinSvgKey[] = [
  'github',
  'x',
  'instagram',
  'youtube',
  'linkedin',
  'tiktok',
  'twitch',
  'discord',
  'mail',
  'globe',
  'calendar',
  'figma',
  'newsletter',
  'podcast',
  'terminal',
  'code',
  'sparkles',
] as const;

export function isValidHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) {
    return trimmed.length > 7;
  }
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidHexColor(color: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim());
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  const trimmed = rawSvg.trim();
  if (!trimmed) return '';
  if (!/^<svg[\s>]/i.test(trimmed)) {
    return '';
  }

  return trimmed
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
}

export function slugifyId(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'item'
  );
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateBioConfig(config: unknown): ValidationResult {
  const errors: string[] = [];

  if (!config || typeof config !== 'object') {
    return { valid: false, errors: ['Configuración inválida: debe ser un objeto.'] };
  }

  const c = config as Partial<BioConfig>;

  if (!c.site || typeof c.site !== 'object') {
    errors.push('Falta la sección site.');
  } else {
    if (!c.site.title?.trim()) errors.push('site.title es obligatorio.');
    if (!c.site.description?.trim()) errors.push('site.description es obligatorio.');
    if (c.site.url?.trim() && !/^https?:\/\//i.test(c.site.url.trim())) {
      errors.push('site.url debe comenzar por http:// o https://.');
    }
    if (c.site.cloudflareBeaconToken && !isValidBeaconToken(c.site.cloudflareBeaconToken)) {
      errors.push('site.cloudflareBeaconToken tiene un formato inválido.');
    }
  }

  if (!c.theme || typeof c.theme !== 'object') {
    errors.push('Falta la sección theme.');
  } else {
    if (!isValidHexColor(c.theme.bgCanvas || '')) errors.push('theme.bgCanvas debe ser un color hex.');
    if (!isValidHexColor(c.theme.surfaceCard || '')) errors.push('theme.surfaceCard debe ser un color hex.');
    if (!isValidHexColor(c.theme.textPrimary || '')) errors.push('theme.textPrimary debe ser un color hex.');
    if (!isValidHexColor(c.theme.textSecondary || '')) errors.push('theme.textSecondary debe ser un color hex.');
  }

  if (!c.hero || typeof c.hero !== 'object') {
    errors.push('Falta la sección hero.');
  } else {
    if (!c.hero.name?.trim()) errors.push('hero.name es obligatorio.');
    if (!c.hero.handle?.trim()) errors.push('hero.handle es obligatorio.');
    if (!c.hero.role?.trim()) errors.push('hero.role es obligatorio.');
    if (!c.hero.bio?.trim()) errors.push('hero.bio es obligatorio.');
    if (c.hero.availability?.enabled && !c.hero.availability.text?.trim()) {
      errors.push('hero.availability.text es obligatorio cuando el estado está activo.');
    }

    if (!Array.isArray(c.hero.backgroundSlides)) {
      errors.push('hero.backgroundSlides debe ser un array.');
    } else if (c.hero.backgroundSlides.length > MAX_HERO_BG_SLIDES) {
      errors.push(`hero.backgroundSlides admite como máximo ${MAX_HERO_BG_SLIDES} fotos.`);
    } else {
      c.hero.backgroundSlides.forEach((bg, idx) => {
        if (!bg.imageAsset?.trim()) {
          errors.push(`hero.backgroundSlides[${idx}].imageAsset es obligatorio.`);
        }
      });
    }

    if (!Array.isArray(c.hero.socials)) {
      errors.push('hero.socials debe ser un array.');
    } else {
      c.hero.socials.forEach((soc, idx) => {
        if (!soc.label?.trim()) errors.push(`hero.socials[${idx}].label es obligatorio.`);
        if (!soc.href || !isValidHref(soc.href)) {
          errors.push(`hero.socials[${idx}].href debe ser una URL válida.`);
        }
        const hasKey = soc.svgKey && BUILTIN_SVG_KEYS.includes(soc.svgKey);
        const hasMarkup = Boolean(soc.svgMarkup && sanitizeSvgMarkup(soc.svgMarkup));
        if (!hasKey && !hasMarkup) {
          errors.push(`hero.socials[${idx}] requiere un svgKey válido o un <svg> válido.`);
        }
      });
    }
  }

  if (!Array.isArray(c.items) || c.items.length === 0) {
    errors.push('Debe existir al menos un bloque en items.');
  } else {
    const seenIds = new Set<string>();
    c.items.forEach((item, index) => {
      const prefix = `items[${index}]`;
      if (!item.id?.trim()) {
        errors.push(`${prefix}.id es obligatorio.`);
      } else if (seenIds.has(item.id)) {
        errors.push(`${prefix}.id "${item.id}" está duplicado.`);
      } else {
        seenIds.add(item.id);
      }

      if (
        item.type !== 'pill' &&
        item.type !== 'card' &&
        item.type !== 'slider' &&
        item.type !== 'separator' &&
        item.type !== 'youtube'
      ) {
        errors.push(`${prefix}.type debe ser "pill", "card", "slider", "youtube" o "separator".`);
      }

      if (!item.title?.trim()) {
        errors.push(`${prefix}.title es obligatorio.`);
      }

      if (item.type !== 'separator') {
        if (item.colSpan !== 1 && item.colSpan !== 2 && item.colSpan !== 3 && item.colSpan !== 4) {
          errors.push(`${prefix}.colSpan debe ser 1, 2, 3 o 4.`);
        }

        if (item.rowSpan !== 1 && item.rowSpan !== 2) {
          errors.push(`${prefix}.rowSpan debe ser 1 o 2.`);
        }
      }

      if (!ACCENT_THEMES.includes(item.accent)) {
        errors.push(`${prefix}.accent inválido.`);
      }

      if (item.type === 'card') {
        if (!item.description?.trim()) {
          errors.push(`${prefix}.description es obligatorio para cards.`);
        }
        if (!item.backgroundImageAsset?.trim()) {
          errors.push(`${prefix}.backgroundImageAsset es obligatorio para cards con imagen de fondo.`);
        }
        if (!item.href || !isValidHref(item.href)) {
          errors.push(`${prefix}.href debe ser una URL válida.`);
        }
      }

      if (item.type === 'pill') {
        if (!item.href || !isValidHref(item.href)) {
          errors.push(`${prefix}.href debe ser una URL válida.`);
        }
        if (item.iconKind === 'image' && !item.imageAsset?.trim()) {
          errors.push(`${prefix}.imageAsset es obligatorio cuando iconKind es "image".`);
        }
        if (item.iconKind === 'svg') {
          const hasKey = item.svgKey && BUILTIN_SVG_KEYS.includes(item.svgKey);
          const hasMarkup = Boolean(item.svgMarkup && sanitizeSvgMarkup(item.svgMarkup));
          if (!hasKey && !hasMarkup) {
            errors.push(`${prefix} requiere un svgKey válido o svgMarkup <svg> válido.`);
          }
        }
      }

      if (item.type === 'slider') {
        if (item.aspectRatio !== '3:4' && item.aspectRatio !== '1:1') {
          errors.push(`${prefix}.aspectRatio debe ser "3:4" o "1:1".`);
        }
        if (!item.buttonLabel?.trim()) {
          errors.push(`${prefix}.buttonLabel es obligatorio para el slider.`);
        }
        const targetHref = item.buttonHref || item.href;
        if (!targetHref || !isValidHref(targetHref)) {
          errors.push(`${prefix}.buttonHref debe ser una URL válida.`);
        }
        if (!Array.isArray(item.slides) || item.slides.length === 0) {
          errors.push(`${prefix}.slides debe incluir al menos una foto.`);
        } else {
          item.slides.forEach((sl, sIdx) => {
            if (!sl.imageAsset?.trim()) {
              errors.push(`${prefix}.slides[${sIdx}].imageAsset es obligatorio.`);
            }
          });
        }
      }

      if (item.type === 'youtube') {
        if (!extractYouTubeId(item.youtubeUrl || '')) {
          errors.push(`${prefix}.youtubeUrl debe ser una URL o ID válido de YouTube.`);
        }
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function normalizeBioConfig(config: BioConfig): BioConfig {
  return {
    site: {
      title: config.site.title.trim(),
      description: config.site.description.trim(),
      lang: (config.site.lang || 'es').trim(),
      ...(config.site.url?.trim() ? { url: config.site.url.trim().replace(/\/+$/, '') } : {}),
      ...(config.site.cloudflareBeaconToken?.trim()
        ? { cloudflareBeaconToken: config.site.cloudflareBeaconToken.trim() }
        : {}),
    },
    theme: {
      bgCanvas: config.theme.bgCanvas.trim(),
      surfaceCard: config.theme.surfaceCard.trim(),
      surfaceIcon: (config.theme.surfaceIcon || '#181c2b').trim(),
      textPrimary: config.theme.textPrimary.trim(),
      textSecondary: config.theme.textSecondary.trim(),
    },
    hero: {
      name: config.hero.name.trim(),
      handle: config.hero.handle.trim(),
      role: config.hero.role.trim(),
      location: (config.hero.location || '').trim(),
      bio: config.hero.bio.trim(),
      avatarAsset: config.hero.avatarAsset.trim(),
      avatarAlt: (config.hero.avatarAlt || config.hero.name).trim(),
      availability: {
        enabled: Boolean(config.hero.availability?.enabled),
        tone: AVAILABILITY_TONES.includes(config.hero.availability?.tone as AvailabilityTone)
          ? (config.hero.availability?.tone as AvailabilityTone)
          : 'available',
        text: (config.hero.availability?.text || 'Disponible para nuevos proyectos').trim(),
      },
      backgroundSlides: (config.hero.backgroundSlides || [])
        .slice(0, MAX_HERO_BG_SLIDES)
        .map((bg, idx) => ({
          id: slugifyId(bg.id || `hero-bg-${idx + 1}`),
          imageAsset: bg.imageAsset.trim(),
          alt: (bg.alt || `Fondo ambiental ${idx + 1}`).trim(),
        })),
      socials: config.hero.socials.map((soc) => {
        const cleanedSvg = soc.svgMarkup ? sanitizeSvgMarkup(soc.svgMarkup) : undefined;
        return {
          id: slugifyId(soc.id || soc.label),
          label: soc.label.trim(),
          href: soc.href.trim(),
          accent: ACCENT_THEMES.includes(soc.accent) ? soc.accent : 'google-ai',
          ...(soc.svgKey ? { svgKey: soc.svgKey } : {}),
          ...(cleanedSvg ? { svgMarkup: cleanedSvg } : {}),
        };
      }),
    },
    items: config.items.map((item) => {
      if (item.type === 'separator') {
        return {
          id: slugifyId(item.id || item.title),
          type: 'separator',
          title: item.title.trim(),
          href: '#',
          colSpan: 4,
          rowSpan: 1,
          accent: ACCENT_THEMES.includes(item.accent) ? item.accent : 'google-ai',
          iconKind: 'svg',
        };
      }

      const cleanedSvg = item.svgMarkup ? sanitizeSvgMarkup(item.svgMarkup) : undefined;
      return {
        id: slugifyId(item.id || item.title),
        type: item.type,
        title: item.title.trim(),
        ...(item.description?.trim() ? { description: item.description.trim() } : {}),
        href: (item.href || item.buttonHref || 'https://example.com').trim(),
        colSpan: item.colSpan,
        rowSpan: item.rowSpan || 1,
        accent: item.accent,
        iconKind: item.iconKind || 'svg',
        ...(item.iconKind === 'svg' && item.svgKey ? { svgKey: item.svgKey } : {}),
        ...(item.iconKind === 'svg' && cleanedSvg ? { svgMarkup: cleanedSvg } : {}),
        ...(item.iconKind === 'image' && item.imageAsset ? { imageAsset: item.imageAsset.trim() } : {}),
        ...(item.backgroundImageAsset?.trim()
          ? { backgroundImageAsset: item.backgroundImageAsset.trim() }
          : {}),
        ...(item.meta?.trim() ? { meta: item.meta.trim() } : {}),
        ...(item.type === 'slider'
          ? {
              aspectRatio: item.aspectRatio === '1:1' ? '1:1' : '3:4',
              buttonLabel: (item.buttonLabel || 'Ver más').trim(),
              buttonHref: (item.buttonHref || item.href || 'https://example.com').trim(),
              slides: (item.slides || []).map((sl, sIdx) => ({
                id: slugifyId(sl.id || `slide-${sIdx + 1}`),
                imageAsset: sl.imageAsset.trim(),
                alt: (sl.alt || `Foto ${sIdx + 1}`).trim(),
                ...(sl.caption?.trim() ? { caption: sl.caption.trim() } : {}),
              })),
            }
          : {}),
        ...(item.type === 'youtube'
          ? {
              youtubeUrl: (item.youtubeUrl || '').trim(),
            }
          : {}),
      };
    }),
    footer: {
      leftText: (config.footer?.leftText || config.hero.name).trim(),
      rightText: (config.footer?.rightText || `${config.items.length} bloques activos`).trim(),
    },
  };
}

export function serializeBioConfigJs(config: BioConfig): string {
  const normalized = normalizeBioConfig(config);
  const json = JSON.stringify(normalized, null, 2);

  return `/**
 * Archivo central en JavaScript con todos los datos y variables de la página.
 * Editado automáticamente desde el panel local (\`pnpm panel\`) o manualmente.
 *
 * @type {import('../lib/bio-schema').BioConfig}
 */
export const bioConfig = ${json};
`;
}
