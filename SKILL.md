---
name: ez-logo-intro
description: >-
  Turns a logo (SVG, or PNG/JPG via tracing) into a 3–8 second motion-graphic intro video, horizontal or vertical (9:16 for Reels/TikTok/Shorts) (MP4, WebM, GIF, or transparent MOV) using Remotion, with ten presets: StrokeDraw, MaskReveal, PieceByPiece, Glitch, ParticleAssemble, SliceReveal, Spotlight, DropBounce, NeonSign and InkBleed. Use when the user asks for a logo animation, logo reveal, animated logo, video intro/opener/outro, or bumper. Also triggers in Indonesian — "animasi logo", "logo bergerak", "intro video", "opening video", "bikin logo jadi video", "motion graphic logo". Works in Indonesian and English.
---

# EZ Logo Intro

Turn a logo into a short, polished intro video. The skill folder is a small Node/Remotion
project: scripts analyze the logo and render it; presets in `src/presets/` do the motion.

## Language / Bahasa

Reply in the language the user writes in (Bahasa Indonesia or English) and keep it for the
whole task. Pass the same language to every script with `--lang id` or `--lang en` so its
reports match. Preset names, config keys and file names stay in English in both languages.
Use `references/glossary.md` for consistent Indonesian terms.

## Workflow

### 1. Set up (once per machine)
- `cd` into this skill's folder (the one containing this SKILL.md). Run `npm install` if
  `node_modules/` is missing. Needs Node.js 18+.
- Remotion downloads its own headless Chrome on first render. If that is blocked (offline,
  firewall), set `REMOTION_BROWSER_EXECUTABLE=/path/to/chrome` (any Chrome/Chromium).

### 2. Get a usable logo
- Best: **SVG with text converted to outlines**. Also fine: export SVG from AI/PDF/Figma.
- PNG/JPG only → `bash scripts/vectorize.sh logo.png` (single color only; see
  `references/logo-prep.md`). For multi-color rasters, ask the user for a vector file first.
- Only animate a logo the user owns or is allowed to use (their brand or a client's).

### 3. Prepare + analyze
```bash
node scripts/prepare_logo.mjs path/to/logo.svg --lang id
```
This writes `public/logo.json` (the logo split into animatable pieces, grouped into
icon / wordmark lines / tagline) and prints a report: piece count, layout, colors,
suggested background, recoloring hint, preset ranking and warnings. Read the report before
choosing anything. Fix every warning about `<text>`, `<use>` or embedded images first: those
parts are skipped.

### 4. Decide the brief
If the user did not say, ask at most **one** short question that covers the gaps
(mood, where the video goes and light or dark background). Otherwise use these defaults:

| Decision | Default |
|---|---|
| Preset | the report's top pick; see `references/presets.md` for mood mapping |
| Aspect | 16:9 (YouTube). Reels/TikTok/Shorts → 9:16, feed → 1:1 or 4:5 |
| Duration | 5 s (range 3–8). Longer than 6 s feels slow for an intro |
| Background | the report's suggestion; brand color if the user gives one |
| Dark background + dark logo parts | use the `recolor` hint from the report |

### 5. Write a config
Create a JSON config in the user's working folder (never inside `examples/`). All keys are
optional except `logo`. See `references/config.md` for every key.
```json
{
  "preset": "MaskReveal",
  "logo": "public/logo.json",
  "aspect": "16:9",
  "durationInSeconds": 5,
  "background": { "type": "radial", "color": "#F3EDE3", "color2": "#FFFDF8" },
  "recolor": {},
  "shine": true
}
```

### 6. Preview before rendering
```bash
node scripts/render.mjs --config my-intro.json --preview --lang id
```
This produces `out/<name>-<preset>-preview.png`, a 2×2 sheet at 12% / 30% / 50% / 97% of the
timeline. **Look at it** (open the image) and check it against this list:
- Final frame: the logo is complete, centered, not cropped, and has comfortable margins.
- Contrast: every part of the logo is readable on the background. If not, use `recolor` or
  change the background.
- Mid frames: the motion reads clearly and looks intentional, not broken.
Fix the config and preview again until all three pass.

### 7. Render and deliver
```bash
node scripts/render.mjs --config my-intro.json --lang id                   # MP4
node scripts/render.mjs --config my-intro.json --transparent               # MOV ProRes 4444 with alpha
node scripts/render.mjs --config my-intro.json --format webm|gif
node scripts/render.mjs --config my-intro.json --preset PieceByPiece --aspect 9:16
```
Send the user the video. Then offer **one** useful variation, for example another
preset, a 9:16 version, or a transparent version for their video editor.

## Revisions: what users usually ask

| Request (EN / ID) | Change |
|---|---|
| faster / slower — "lebih cepat / pelan" | `speed` 1.3 / 0.75 (or `durationInSeconds`) |
| bigger / smaller logo — "logo lebih besar / kecil" | `logoScale` (0.45–0.8) |
| dark version — "versi latar gelap" | `background` dark + `recolor` from the report |
| no glint — "tanpa kilau" | `shine: false` |
| add slogan — "tambah slogan" | `tagline: { "text": "...", "font": "fonts/Brand.otf" }`, with the font file in `public/` |
| music — "pakai musik" | put file in `public/`, `"audio": "intro.mp3"` (user must own the rights) |
| different random motion — "acak ulang" | change `seed` (PieceByPiece) |
| ends too abruptly — "akhirnya mendadak" | `fadeOut: true`, or longer duration |

## Troubleshooting
- **Pieces look wrong / holes filled in**: the SVG has overlapping shapes or unusual
  winding. Re-prepare with `--no-split`. Pieces then animate per original path.
- **Hundreds of pieces** (detailed illustrations, traced logos): prefer StrokeDraw or
  MaskReveal, or `--no-split`.
- **Render fails to launch the browser**: set `REMOTION_BROWSER_EXECUTABLE`.
- **Custom motion beyond the presets**: copy a preset in `src/presets/`, register it in
  `src/Root.tsx` and `PRESETS` in `scripts/render.mjs`. Preview live with `npm run studio`.

## Files
- `scripts/prepare_logo.mjs`: SVG to `public/logo.json` and a report
- `scripts/analyze_logo.mjs`: report only, `--bg` contrast check, `--json` for machines
- `scripts/render.mjs`: preview stills and video render
- `scripts/vectorize.sh`: PNG/JPG to single-color SVG (potrace)
- `src/presets/*.tsx`: the motion presets; `src/lib/stage.tsx`: shared framing and timing
- `references/presets.md`, `config.md`, `motion-principles.md`, `logo-prep.md`, `glossary.md`
