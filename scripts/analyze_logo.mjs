#!/usr/bin/env node
// Describe a logo and recommend presets / background / recoloring.
//   node scripts/analyze_logo.mjs <logo.svg|logo.json> [--bg "#101010"] [--json] [--lang id|en]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { svgToManifest, contrast, luminance } from './lib/svg.mjs';
import { detectLang, t } from './lib/i18n.mjs';

// near-neutral = low saturation (greys, black, charcoal) — brand colors like red stay untouched
const saturation = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return Math.max(r, g, b) - Math.min(r, g, b);
};
const isNeutral = (hex) => saturation(hex) < 0.15;

export function recommend(m, bg) {
  const darkShare = m.colors.filter((c) => c.luminance < 0.18).reduce((a, c) => a + c.share, 0);
  const lightShare = m.colors.filter((c) => c.luminance > 0.7).reduce((a, c) => a + c.share, 0);
  let background;
  if (darkShare >= 0.4) background = { mode: 'light', color: '#F6F2EA', recolorForDark: Object.fromEntries(m.colors.filter((c) => c.luminance < 0.18 && isNeutral(c.hex)).map((c) => [c.hex, '#F6F2EA'])) };
  else if (lightShare >= 0.4) background = { mode: 'dark', color: '#111111' };
  else background = { mode: 'either', color: '#111111' };

  const hasIcon = m.layout.clusters.some((c) => c.role === 'icon');
  const n = m.pieceCount;
  const avgThin = m.pieces.reduce((a, p) => a + (p.area / Math.max(p.length, 1)), 0) / n; // ~ half stroke thickness
  const thinRatio = avgThin / Math.max(m.box.w, m.box.h);
  const fit = {
    StrokeDraw: 0.7 + (thinRatio < 0.01 ? 0.2 : 0) + (n > 250 ? -0.2 : 0),
    MaskReveal: 0.75 + (n < 3 ? 0.2 : 0) + (m.layout.clusters.length > 1 ? 0.05 : 0),
    PieceByPiece: n < 3 ? 0.2 : 0.6 + (hasIcon ? 0.15 : 0) + (n >= 6 && n <= 120 ? 0.15 : -0.1),
    Glitch: 0.6 + (m.colors.some((c) => c.share > 0.1 && saturation(c.hex) > 0.5) ? 0.1 : 0) + (n > 150 ? -0.2 : 0),
    ParticleAssemble: 0.55 + (n <= 150 ? 0.1 : -0.15) + (background.mode === 'dark' ? 0.1 : 0),
    Spotlight: 0.6 + (n <= 200 ? 0.1 : -0.1) + (background.mode === 'dark' ? 0.15 : 0),
    NeonSign: 0.55 + (n <= 120 ? 0.1 : -0.15) + (background.mode === 'dark' ? 0.15 : -0.05),
    InkBleed: 0.55 + (n <= 150 ? 0.1 : -0.1) + (background.mode === 'light' ? 0.15 : 0),
    DropBounce: n < 3 ? 0.2 : 0.55 + (n >= 4 && n <= 100 ? 0.15 : -0.1) + (m.layout.clusters.length > 1 ? 0.05 : 0),
    SliceReveal: 0.7 + (m.layout.clusters.length > 1 ? 0.1 : 0) + (n > 250 ? -0.1 : 0),
  };
  const presets = Object.entries(fit).map(([k, v]) => ({ preset: k, score: +Math.min(1, v).toFixed(2) })).sort((a, b) => b.score - a.score);

  const contrastIssues = bg
    ? m.colors.filter((c) => c.share > 0.05 && contrast(c.hex, bg) < 2).map((c) => ({ color: c.hex, ratio: +contrast(c.hex, bg).toFixed(2) }))
    : [];
  return { background, presets, contrastIssues };
}

export function report(m, { lang = 'en', bg } = {}) {
  const r = recommend(m, bg);
  const role = (x) => t(lang, 'roles', x);
  const L = [];
  L.push(`${t(lang, 'pieces')}: ${m.pieceCount}`);
  L.push(`${t(lang, 'layout')}: ${m.layout.axis} — ${t(lang, 'clusters').toLowerCase()}: ` +
    m.layout.clusters.map((c) => `${role(c.role)} (${c.count}, ${c.rows.length} ${t(lang, 'rows')}: ${c.rows.map((x) => role(x.role)).join(' / ')})`).join(' + '));
  L.push(`${t(lang, 'colors')}: ` + m.colors.map((c) => `${c.hex} ${(c.share * 100).toFixed(0)}%`).join(', '));
  L.push(`${t(lang, 'recBg')}: ${r.background.mode} ${r.background.color}`);
  if (r.background.recolorForDark && Object.keys(r.background.recolorForDark).length)
    L.push(`  ${t(lang, 'recolorHint')} "recolor": ${JSON.stringify(r.background.recolorForDark)}`);
  L.push(`${t(lang, 'recPresets')}:`);
  for (const p of r.presets) L.push(`  - ${p.preset} (${p.score}) — ${t(lang, 'presetWhy', p.preset)}`);
  for (const c of r.contrastIssues) L.push(`! ${t(lang, 'lowContrast')} ${bg}: ${c.color} (${c.ratio}:1)`);
  for (const w of m.warnings) L.push(`! ${t(lang, 'warn', w)}`);
  return L.join('\n');
}

// CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lang = detectLang();
  const args = process.argv.slice(2);
  const file = args.find((a, i) => !a.startsWith('--') && !['--bg', '--lang'].includes(args[i - 1]));
  if (!file) { console.error(t(lang, 'usageAnalyze')); process.exit(1); }
  const raw = fs.readFileSync(file, 'utf8');
  const m = file.endsWith('.json') ? JSON.parse(raw) : await svgToManifest(raw);
  const bg = args.includes('--bg') ? args[args.indexOf('--bg') + 1] : undefined;
  if (args.includes('--json')) {
    const { pieces, ...summary } = m;
    console.log(JSON.stringify({ ...summary, recommendation: recommend(m, bg) }, null, 2));
  } else console.log(report(m, { lang, bg }));
}

export { luminance };
