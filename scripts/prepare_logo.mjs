#!/usr/bin/env node
// Convert a logo SVG into an animation-ready manifest (JSON).
//   node scripts/prepare_logo.mjs logo.svg [--out public/logo.json] [--no-split] [--lang id|en]
// Also writes src/generated/current-logo.json so Remotion Studio previews this logo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgToManifest } from './lib/svg.mjs';
import { detectLang, t } from './lib/i18n.mjs';
import { report } from './analyze_logo.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lang = detectLang();
const args = process.argv.slice(2);
const input = args.find((a, i) => !a.startsWith('--') && !['--out', '--lang'].includes(args[i - 1]));
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);

if (!input) {
  console.error(t(lang, 'usagePrepare'));
  process.exit(1);
}
const text = fs.readFileSync(input, 'utf8');
if (!/<svg[\s>]/i.test(text)) {
  console.error(t(lang, 'notSvg'));
  process.exit(2);
}

let manifest;
try {
  manifest = await svgToManifest(text, { split: !args.includes('--no-split') });
} catch (e) {
  console.error(e.message === 'NO_SHAPES' ? t(lang, 'noShapes') : e);
  process.exit(3);
}
manifest.name = path.basename(input).replace(/\.svg$/i, '');

const out = path.resolve(opt('--out', path.join(ROOT, 'public', 'logo.json')));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(manifest));
const gen = path.join(ROOT, 'src', 'generated', 'current-logo.json');
fs.mkdirSync(path.dirname(gen), { recursive: true });
fs.writeFileSync(gen, JSON.stringify(manifest));

console.log(`${t(lang, 'saved')}: ${path.relative(process.cwd(), out)}\n`);
console.log(report(manifest, { lang }));
