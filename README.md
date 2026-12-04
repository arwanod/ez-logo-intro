# EZ Logo Intro

**English** · [Bahasa Indonesia](README.id.md)

An Agent Skill and Node scripts that turn a logo into a short motion-graphic intro for
video. The output is MP4, WebM, GIF, or MOV with transparency. It runs on
[Remotion](https://remotion.dev), so every frame is rendered from code and stays sharp at
any size.

Use it with an AI agent (Claude, and other tools that read `SKILL.md`). Ask in English or
Bahasa Indonesia, e.g. *"animate my logo for a YouTube intro"* or *"bikin animasi logo
untuk intro Reels"*. You can also run the scripts yourself.

## Presets

| Preset | What happens | Mood |
|---|---|---|
| `StrokeDraw` | outlines draw themselves, then fill with color | elegant, crafted |
| `MaskReveal` | icon opens through an iris, letters rise from behind a line, light sweep | premium, corporate |
| `PieceByPiece` | shapes fly in, spinning, and snap together | energetic, playful |
| `Glitch` | flicker, torn slices and RGB split, then it stabilizes | techy, gaming, streetwear |
| `ParticleAssemble` | dots swirl in, settle on the outline, then the fill appears | futuristic, magical |
| `SliceReveal` | logo cut into strips sliding in from alternating sides | modern, bold, editorial |
| `Spotlight` | a searchlight sweeps over the dark logo, then the lights come up | cinematic, premium |
| `DropBounce` | pieces drop in, squash and bounce to rest | playful, friendly |
| `NeonSign` | outlines ignite like neon tubes with flicker and glow | retro, nightlife |
| `InkBleed` | ink blots spread with ragged edges to form each shape | organic, handmade |

## Requirements
- Node.js 18+
- Chrome/Chromium. Remotion downloads one automatically. If you are offline, set
  `REMOTION_BROWSER_EXECUTABLE`.
- Optional: `potrace` + ImageMagick to trace PNG/JPG logos

## Quick start
```bash
git clone https://github.com/arwanod/ez-logo-intro.git
cd ez-logo-intro
npm install

# 1. prepare your logo (SVG, text converted to outlines)
node scripts/prepare_logo.mjs path/to/logo.svg

# 2. quick 4-frame preview → out/<name>-<preset>-preview.png
node scripts/render.mjs --preset MaskReveal --preview

# 3. render
node scripts/render.mjs --preset MaskReveal                 # MP4 16:9
node scripts/render.mjs --preset StrokeDraw --aspect 9:16   # Reels / TikTok
node scripts/render.mjs --preset PieceByPiece --transparent # MOV with alpha
```
For full control, use a config file (see `examples/` and `references/config.md`):
```bash
node scripts/render.mjs --config examples/config.mask-dark.json
```
Live preview while you edit: `npm run studio`.

## Using it as a skill
Copy or clone this folder into your agent's skills directory (for Claude Code:
`~/.claude/skills/ez-logo-intro/`), or upload it as a skill in Claude. The agent reads
`SKILL.md` and runs the workflow: prepare → choose → preview → check → render.

## How it works
1. `prepare_logo.mjs` parses the SVG. It resolves CSS classes, bakes in transforms, and
   splits compound paths into islands (outer shape + holes). It then groups the pieces into
   **icon / wordmark lines / tagline** and writes `public/logo.json`.
2. `analyze_logo.mjs` (run automatically by prepare) reports colors, layout and a suggested
   background, and ranks the presets.
3. `render.mjs` bundles the Remotion project once, then renders stills or the final video
   with your config as props.
4. Presets in `src/presets/` animate the pieces. `src/lib/stage.tsx` handles framing,
   timing, background, tagline, audio and the light sweep.

## Structure
```
SKILL.md              instructions for the agent (bilingual workflow)
references/           presets, config keys, motion principles, logo prep, glossary
scripts/              prepare_logo · analyze_logo · render · vectorize.sh · lib/
src/                  Remotion project (Root.tsx, presets/, lib/)
public/               prepared logo.json, fonts and audio for taglines/music
examples/             demo logo + example configs
```

## Adding a preset
Copy a file in `src/presets/` and export it in `PRESETS` in `src/Root.tsx`. Add its
name to `PRESETS` in `scripts/render.mjs` and document it in `references/presets.md`.

## License
MIT for this repository. **Remotion has its own license**: free for individuals and
organizations of up to 3 people; larger companies need a Remotion Company License. See
[remotion.dev/license](https://remotion.dev/license). Only animate logos you own or have
permission to use.
