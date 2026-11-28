/**
 * Archivo central en JavaScript con todos los datos y variables de la página.
 * Editado automáticamente desde el panel local (`pnpm panel`) o manualmente.
 *
 * @type {import('../lib/bio-schema').BioConfig}
 */
export const bioConfig = {
  "site": {
    "title": "Oliver Campos - Dibujante en sus ratos libres",
    "description": "Enlaces, proyectos, galería visual y redes de Oliver Campos, dibujos, ilustraciones y webcomics.",
    "lang": "es",
    "url": "https://oliveracart.pages.dev"
  },
  "theme": {
    "bgCanvas": "#07080d",
    "surfaceCard": "#10131d",
    "surfaceIcon": "#181c2b",
    "textPrimary": "#f4f6fb",
    "textSecondary": "#a2acc2"
  },
  "hero": {
    "name": "Oliver Campos",
    "handle": "@oliveracart",
    "role": "Dibujos · Diseño de personajes",
    "location": "Venezuela, VE",
    "bio": "Construyo interfaces de alto rendimiento, sistemas de diseño en CSS puro y herramientas experimentales para la web moderna.",
    "avatarAsset": "hero-avatar.webp",
    "avatarAlt": "Retrato editorial de Sofía Mendoza",
    "availability": {
      "enabled": true,
      "tone": "available",
      "text": "Comisiones Abiertas"
    },
    "backgroundSlides": [
      {
        "id": "hero-bg-1",
        "imageAsset": "hero-bg-1.webp",
        "alt": "Refracción de luz sobre prisma oscuro en estudio"
      },
      {
        "id": "hero-bg-2",
        "imageAsset": "hero-bg-2.webp",
        "alt": "Geometría arquitectónica en hormigón y luz diagonal"
      },
      {
        "id": "hero-bg-3",
        "imageAsset": "hero-bg-3.webp",
        "alt": "Escritorio creativo nocturno con iluminación cálida"
      }
    ],
    "socials": [
      {
        "id": "github-social",
        "label": "GitHub",
        "href": "https://github.com",
        "accent": "blue-cyan",
        "svgKey": "github"
      },
      {
        "id": "x-social",
        "label": "X / Twitter",
        "href": "https://x.com",
        "accent": "violet-rose",
        "svgKey": "x"
      },
      {
        "id": "instagram-social",
        "label": "Instagram",
        "href": "https://instagram.com",
        "accent": "google-ai",
        "svgKey": "instagram"
      },
      {
        "id": "youtube-social",
        "label": "YouTube",
        "href": "https://youtube.com",
        "accent": "amber-coral",
        "svgKey": "youtube"
      },
      {
        "id": "linkedin-social",
        "label": "LinkedIn",
        "href": "https://linkedin.com",
        "accent": "emerald-cyan",
        "svgKey": "linkedin"
      }
    ]
  },
  "items": [
    {
      "id": "sec-destacados",
      "type": "separator",
      "title": "Destacados & Enlaces",
      "href": "#",
      "colSpan": 4,
      "rowSpan": 1,
      "accent": "google-ai",
      "iconKind": "svg"
    },
    {
      "id": "github-repo",
      "type": "pill",
      "title": "GitHub",
      "href": "https://github.com",
      "colSpan": 2,
      "rowSpan": 1,
      "accent": "blue-cyan",
      "iconKind": "svg",
      "svgKey": "github"
    },
    {
      "id": "youtube-canal",
      "type": "pill",
      "title": "YouTube",
      "href": "https://youtube.com",
      "colSpan": 2,
      "rowSpan": 1,
      "accent": "violet-rose",
      "iconKind": "svg",
      "svgKey": "youtube"
    },
    {
      "id": "prism-ai-lab",
      "type": "card",
      "title": "Prism AI Lab",
      "description": "Laboratorio de interfaces generativas, bordes prismáticos y micro-interacciones sin filtros pesados.",
      "href": "https://github.com",
      "colSpan": 2,
      "rowSpan": 2,
      "accent": "google-ai",
      "iconKind": "image",
      "imageAsset": "prism-studio.webp",
      "backgroundImageAsset": "prism-bg.webp",
      "meta": "Proyecto destacado · 2x2"
    },
    {
      "id": "bento-kit-vanilla",
      "type": "card",
      "title": "Bento Kit Vanilla",
      "description": "Plantilla modular con Astro, islas en Svelte y CSS nativo lista para Cloudflare Pages.",
      "href": "https://astro.build",
      "colSpan": 2,
      "rowSpan": 1,
      "accent": "emerald-cyan",
      "iconKind": "image",
      "imageAsset": "spatial-grid.webp",
      "backgroundImageAsset": "bento-bg.webp",
      "meta": "Open Source"
    },
    {
      "id": "sec-galeria",
      "type": "separator",
      "title": "Galería & Lecturas",
      "href": "#",
      "colSpan": 4,
      "rowSpan": 1,
      "accent": "violet-rose",
      "iconKind": "svg"
    },
    {
      "id": "galeria-estudio",
      "type": "slider",
      "title": "Cuaderno visual",
      "href": "https://instagram.com",
      "colSpan": 2,
      "rowSpan": 1,
      "accent": "google-ai",
      "iconKind": "svg",
      "svgKey": "sparkles",
      "aspectRatio": "3:4",
      "buttonLabel": "Ver galería",
      "buttonHref": "https://instagram.com",
      "slides": [
        {
          "id": "slide-1",
          "imageAsset": "studio-arch.webp",
          "alt": "Geometría arquitectónica en hormigón y luz diagonal",
          "caption": "Serie Arquitectura · 01"
        },
        {
          "id": "slide-2",
          "imageAsset": "studio-desk.webp",
          "alt": "Escritorio minimalista con teclado mecánico y lámpara de aluminio",
          "caption": "Estudio Madrid · 02"
        },
        {
          "id": "slide-3",
          "imageAsset": "glass-form.webp",
          "alt": "Escultura de vidrio ahumado con reflejos azul y rosa",
          "caption": "Prisma Óptico · 03"
        }
      ]
    },
    {
      "id": "notas-diseno",
      "type": "card",
      "title": "Notas de Diseño",
      "description": "Ensayos quincenales sobre tipografía oscura, accesibilidad y arquitectura web.",
      "href": "https://svelte.dev",
      "colSpan": 2,
      "rowSpan": 1,
      "accent": "amber-coral",
      "iconKind": "svg",
      "svgKey": "newsletter",
      "backgroundImageAsset": "notes-bg.webp",
      "meta": "Newsletter"
    },
    {
      "id": "sec-video",
      "type": "separator",
      "title": "Video & Contacto",
      "href": "#",
      "colSpan": 4,
      "rowSpan": 1,
      "accent": "amber-coral",
      "iconKind": "svg"
    },
    {
      "id": "youtube-showcase",
      "type": "youtube",
      "title": "Cómo construir sistemas Bento ultrarrápidos con CSS puro",
      "href": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      "colSpan": 4,
      "rowSpan": 1,
      "accent": "amber-coral",
      "iconKind": "svg",
      "backgroundImageAsset": "prism-bg.webp",
      "meta": "YouTube · Charla técnica",
      "youtubeUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
    },
    {
      "id": "consultoria-1-1",
      "type": "pill",
      "title": "Reserva una sesión de consultoría 1:1",
      "href": "https://cal.com",
      "colSpan": 4,
      "rowSpan": 1,
      "accent": "google-ai",
      "iconKind": "svg",
      "svgKey": "calendar"
    }
  ],
  "footer": {
    "leftText": "Oliver Campos · 2026",
    "rightText": "Venezuela · Cloudflare Pages"
  }
};
