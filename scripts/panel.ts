import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  AVAILABILITY_TONES,
  BUILTIN_SVG_KEYS,
  ACCENT_THEMES,
  MAX_HERO_BG_SLIDES,
  serializeBioConfigJs,
  validateBioConfig,
  type BioConfig,
} from '../src/lib/bio-schema';
import { optimizeBufferToWebp } from './lib/optimize-image';
import {
  commitAndPushBioChanges,
  inspectGitAndGh,
  pullRebaseOrigin,
  switchGhAccountAndConfigureGit,
} from './lib/git-sync';

if (process.env.CF_PAGES || process.env.NODE_ENV === 'production') {
  console.error('El panel de personalización solo puede ejecutarse en entorno local.');
  process.exit(1);
}

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'src/data/bio.config.js');
const ICONS_DIR = path.join(ROOT, 'src/assets/icons');
const CARDS_DIR = path.join(ROOT, 'src/assets/cards');
const SLIDER_DIR = path.join(ROOT, 'src/assets/slider');
const HERO_BG_DIR = path.join(ROOT, 'src/assets/hero-bg');
const IMAGES_DIR = path.join(ROOT, 'src/assets/images');
const PANEL_HTML_PATH = path.join(ROOT, 'scripts/panel-ui.html');
const PORT = Number.parseInt(process.env.PANEL_PORT || '4321', 10);

async function loadCurrentBioConfig(): Promise<BioConfig> {
  const fileUrl = `${pathToFileURL(CONFIG_PATH).href}?t=${Date.now()}`;
  const mod = (await import(fileUrl)) as { bioConfig: BioConfig };
  return mod.bioConfig;
}

async function listWebpFiles(dir: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dir);
    return entries.filter((f) => /\.webp$/i.test(f)).sort();
  } catch {
    return [];
  }
}

async function listAllAssets() {
  const [icons, cards, slider, heroBgs] = await Promise.all([
    listWebpFiles(ICONS_DIR),
    listWebpFiles(CARDS_DIR),
    listWebpFiles(SLIDER_DIR),
    listWebpFiles(HERO_BG_DIR),
  ]);
  return { icons, cards, slider, heroBgs };
}

async function readJsonBody<T>(req: http.IncomingMessage, maxBytes = 10 * 1024 * 1024): Promise<T> {
  const chunks: Buffer[] = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.byteLength;
    if (total > maxBytes) {
      throw new Error('Payload demasiado grande (máximo 10 MB).');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(raw) as T;
}

function sendJson(res: http.ServerResponse, status: number, payload: unknown) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const method = req.method || 'GET';

  try {
    if (method === 'GET' && url.pathname === '/') {
      const html = await fs.readFile(PANEL_HTML_PATH, 'utf8');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(html);
      return;
    }

    if (method === 'GET' && url.pathname === '/api/config') {
      const [config, assets] = await Promise.all([loadCurrentBioConfig(), listAllAssets()]);
      sendJson(res, 200, {
        config,
        icons: assets.icons,
        cards: assets.cards,
        sliderAssets: assets.slider,
        heroBgAssets: assets.heroBgs,
        maxHeroBgSlides: MAX_HERO_BG_SLIDES,
        availabilityTones: AVAILABILITY_TONES,
        svgKeys: BUILTIN_SVG_KEYS,
        accentThemes: ACCENT_THEMES,
      });
      return;
    }

    if (method === 'POST' && url.pathname === '/api/config') {
      const body = await readJsonBody<{ config: BioConfig }>(req);
      const validation = validateBioConfig(body?.config);
      if (!validation.valid) {
        sendJson(res, 400, { ok: false, errors: validation.errors });
        return;
      }

      const jsSource = serializeBioConfigJs(body.config);
      await fs.writeFile(CONFIG_PATH, jsSource, 'utf8');
      const saved = await loadCurrentBioConfig();
      sendJson(res, 200, {
        ok: true,
        message: 'Guardado en src/data/bio.config.js',
        config: saved,
      });
      return;
    }

    if (method === 'POST' && url.pathname === '/api/optimize-icon') {
      const body = await readJsonBody<{
        fileName: string;
        dataBase64: string;
        target?: 'icon' | 'avatar' | 'card' | 'slider' | 'hero-bg';
      }>(req);

      if (!body?.fileName || !body?.dataBase64) {
        sendJson(res, 400, { ok: false, message: 'Se requiere fileName y dataBase64.' });
        return;
      }

      const base64Clean = body.dataBase64.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(base64Clean, 'base64');
      const target = body.target || 'icon';

      let outDir = ICONS_DIR;
      let targetName = body.fileName;
      let opts: { maxWidth: number; maxHeight: number; quality: number; fit: 'cover' | 'inside' } = {
        maxWidth: 256,
        maxHeight: 256,
        quality: 86,
        fit: 'cover',
      };

      if (target === 'avatar') {
        outDir = IMAGES_DIR;
        targetName = 'hero-avatar.webp';
        opts = { maxWidth: 640, maxHeight: 640, quality: 88, fit: 'cover' };
      } else if (target === 'card') {
        outDir = CARDS_DIR;
        opts = { maxWidth: 1200, maxHeight: 900, quality: 84, fit: 'cover' };
      } else if (target === 'slider') {
        outDir = SLIDER_DIR;
        opts = { maxWidth: 960, maxHeight: 1280, quality: 84, fit: 'cover' };
      } else if (target === 'hero-bg') {
        outDir = HERO_BG_DIR;
        opts = { maxWidth: 1200, maxHeight: 900, quality: 82, fit: 'cover' };
      }

      const result = await optimizeBufferToWebp(buffer, outDir, targetName, opts);
      const assets = await listAllAssets();
      sendJson(res, 200, {
        ok: true,
        fileName: result.fileName,
        sizeBytes: result.sizeBytes,
        originalBytes: result.originalBytes,
        icons: assets.icons,
        cards: assets.cards,
        sliderAssets: assets.slider,
        heroBgAssets: assets.heroBgs,
      });
      return;
    }

    if (method === 'GET' && url.pathname === '/api/git/status') {
      const runFetch = url.searchParams.get('fetch') !== '0';
      const report = await inspectGitAndGh(ROOT, runFetch);
      sendJson(res, 200, report);
      return;
    }

    if (method === 'POST' && url.pathname === '/api/git/switch-account') {
      const body = await readJsonBody<{ username: string }>(req);
      if (!body?.username) {
        sendJson(res, 400, { ok: false, message: 'Falta username.' });
        return;
      }
      const result = await switchGhAccountAndConfigureGit(ROOT, body.username);
      sendJson(res, result.ok ? 200 : 400, result);
      return;
    }

    if (method === 'POST' && url.pathname === '/api/git/pull') {
      const body = await readJsonBody<{ branch?: string }>(req);
      const result = await pullRebaseOrigin(ROOT, body?.branch || 'main');
      sendJson(res, result.ok ? 200 : 400, result);
      return;
    }

    if (method === 'POST' && url.pathname === '/api/git/push') {
      const body = await readJsonBody<{ commitMessage?: string; selectedGhUser?: string }>(req);
      const result = await commitAndPushBioChanges({
        cwd: ROOT,
        commitMessage: body?.commitMessage || 'chore(bio): actualizar enlaces desde panel local',
        selectedGhUser: body?.selectedGhUser,
      });
      sendJson(res, result.ok ? 200 : 400, result);
      return;
    }

    sendJson(res, 404, { error: 'Ruta no encontrada' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error interno del panel';
    sendJson(res, 500, { ok: false, message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\nPanel local de Link in Bio activo en: http://127.0.0.1:${PORT}`);
  console.log('Edita src/data/bio.config.js, optimiza imágenes a WebP y publica con git push.\n');
});
