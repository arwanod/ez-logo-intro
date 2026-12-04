#!/usr/bin/env node
// Render a logo intro from a config file.
//
//   node scripts/render.mjs --config examples/config.stroke.json            → out/<name>-<preset>.mp4
//   node scripts/render.mjs --config my.json --preview                      → 4 still frames (fast check)
//   node scripts/render.mjs --config my.json --preset MaskReveal --format webm
//   node scripts/render.mjs --config my.json --transparent                   → .mov ProRes 4444 with alpha
//   node scripts/render.mjs --logo logo.svg --preset StrokeDraw              → no config file needed
//
// Options override config values. Language for messages: --lang id|en.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { svgToManifest } from './lib/svg.mjs';
import { detectLang, t } from './lib/i18n.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lang = detectLang();
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const flag = (k) => args.includes(k);

const PRESETS = ['StrokeDraw', 'MaskReveal', 'PieceByPiece', 'Glitch', 'ParticleAssemble', 'SliceReveal', 'Spotlight', 'DropBounce', 'NeonSign', 'InkBleed'];
const ASPECTS = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080], '4:5': [1080, 1350], '4k': [3840, 2160] };

// ---------- load config ----------
const cfgPath = opt('--config');
const cfg = cfgPath ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
const rel = (p) => (path.isAbsolute(p) ? p : path.resolve(cfgPath ? path.dirname(cfgPath) : process.cwd(), p));

const preset = opt('--preset', cfg.preset ?? 'StrokeDraw');
if (!PRESETS.includes(preset)) {
  console.error(`${t(lang, 'unknownPreset')}: ${preset} (${PRESETS.join(', ')})`);
  process.exit(1);
}

// logo: manifest JSON or raw SVG (prepared on the fly)
const logoPath = opt('--logo') ? path.resolve(opt('--logo')) : cfg.logo ? rel(cfg.logo) : path.join(ROOT, 'public', 'logo.json');
if (!fs.existsSync(logoPath)) {
  console.error(t(lang, 'missingManifest'));
  process.exit(2);
}
const logo = logoPath.endsWith('.svg')
  ? await svgToManifest(fs.readFileSync(logoPath, 'utf8'), { split: cfg.split !== false })
  : JSON.parse(fs.readFileSync(logoPath, 'utf8'));
logo.name ??= path.basename(logoPath).replace(/\.(svg|json)$/i, '');

// size
let [width, height] = ASPECTS[opt('--aspect', cfg.aspect ?? '16:9')] ?? ASPECTS['16:9'];
const size = opt('--size', cfg.size);
if (size) [width, height] = size.split('x').map(Number);

const format = opt('--format', cfg.output?.format ?? (flag('--transparent') ? 'mov' : 'mp4'));
const transparent = flag('--transparent') || cfg.output?.transparent === true;

const props = {
  logo,
  durationInSeconds: Number(opt('--duration', cfg.durationInSeconds ?? 5)),
  fps: Number(opt('--fps', cfg.fps ?? 30)),
  width,
  height,
  background: transparent ? { type: 'transparent' } : cfg.background ?? { type: 'radial', color: '#0f0f12', color2: '#24242b' },
  recolor: cfg.recolor,
  accent: cfg.accent,
  logoScale: cfg.logoScale ?? 0.6,
  speed: Number(opt('--speed', cfg.speed ?? 1)),
  shine: cfg.shine ?? true,
  seed: Number(opt('--seed', cfg.seed ?? 7)),
  tagline: cfg.tagline,
  audio: cfg.audio,
  fadeOut: cfg.fadeOut ?? false,
};

const outDir = path.join(ROOT, 'out');
fs.mkdirSync(outDir, { recursive: true });
const ext = { mp4: 'mp4', webm: 'webm', mov: 'mov', gif: 'gif' }[format] ?? 'mp4';
const outFile = path.resolve(opt('--out', cfg.output?.file ? rel(cfg.output.file) : path.join(outDir, `${logo.name}-${preset}.${ext}`)));

// ---------- bundle ----------
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || null;
const serveUrl = await bundle({ entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public') });
const composition = await selectComposition({ serveUrl, id: preset, inputProps: props, browserExecutable });

// ---------- preview stills ----------
if (flag('--preview')) {
  const fr = [0.12, 0.3, 0.5, 0.97].map((f) => Math.min(composition.durationInFrames - 1, Math.round(f * composition.durationInFrames)));
  const files = [];
  for (const [i, frame] of fr.entries()) {
    const f = path.join(outDir, `${logo.name}-${preset}-preview-${i + 1}.png`);
    await renderStill({ serveUrl, composition, inputProps: props, frame, output: f, browserExecutable, scale: 0.5 });
    files.push(f);
  }
  // 2×2 contact sheet if ffmpeg is available
  try {
    const sheet = path.join(outDir, `${logo.name}-${preset}-preview.png`);
    execSync(`ffmpeg -y -loglevel error ${files.map((f) => `-i "${f}"`).join(' ')} -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack" "${sheet}"`);
    files.forEach((f) => fs.unlinkSync(f));
    console.log(`${t(lang, 'previewDone')}: ${path.relative(process.cwd(), sheet)}`);
  } catch {
    console.log(`${t(lang, 'previewDone')}:\n${files.map((f) => '  ' + path.relative(process.cwd(), f)).join('\n')}`);
  }
  process.exit(0);
}

// ---------- render video ----------
const codecOpts = {
  mp4: { codec: 'h264', crf: 18, pixelFormat: 'yuv420p' },
  webm: transparent ? { codec: 'vp9', imageFormat: 'png', pixelFormat: 'yuva420p' } : { codec: 'vp9' },
  mov: transparent
    ? { codec: 'prores', proResProfile: '4444', imageFormat: 'png', pixelFormat: 'yuva444p10le' }
    : { codec: 'prores', proResProfile: 'hq' },
  gif: { codec: 'gif', everyNthFrame: 2 },
}[format];

// GIF: render a clean MP4 first, then build an optimized palette with ffmpeg (far better
// quality and smaller files than Remotion's built-in GIF). Falls back if ffmpeg is missing.
const hasFfmpeg = (() => { try { execSync('ffmpeg -version', { stdio: 'ignore' }); return true; } catch { return false; } })();
const viaFfmpegGif = format === 'gif' && hasFfmpeg;
const gifFps = Number(opt('--gif-fps', cfg.output?.gifFps ?? 15));
const gifWidth = Number(opt('--gif-width', cfg.output?.gifWidth ?? 720));
const renderTarget = viaFfmpegGif ? outFile.replace(/\.gif$/i, '') + '.tmp.mp4' : outFile;
const renderCodec = viaFfmpegGif ? { codec: 'h264', crf: 14, pixelFormat: 'yuv420p' } : codecOpts;

console.log(`${t(lang, 'rendering')} ${preset} → ${path.relative(process.cwd(), outFile)} (${width}×${height}, ${props.durationInSeconds}s, ${format}${transparent ? ', alpha' : ''})`);
let last = -1;
await renderMedia({
  serveUrl,
  composition,
  inputProps: props,
  outputLocation: renderTarget,
  browserExecutable,
  ...renderCodec,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10);
    if (p !== last) { last = p; process.stdout.write(`${p * 10}% `); }
  },
});
if (viaFfmpegGif) {
  const vf = `fps=${gifFps},scale=${gifWidth}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a:diff_mode=rectangle`;
  execSync(`ffmpeg -y -loglevel error -i "${renderTarget}" -vf "${vf}" -loop 0 "${outFile}"`);
  fs.unlinkSync(renderTarget);
}
console.log(`\n${t(lang, 'done')}: ${outFile}`);
