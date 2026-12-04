<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo.svg" alt="SHUKIRO logo, the EZ Logo Intro project logo" width="200">
  </picture>
</p>

<h1 align="center">EZ Logo Intro</h1>

<p align="center"><b>English</b> · <a href="README.id.md">Bahasa Indonesia</a></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
  <a href="https://remotion.dev"><img src="https://img.shields.io/badge/made%20with-Remotion-0B84F3" alt="Made with Remotion"></a>
  <img src="https://img.shields.io/badge/Agent-Skill-8A5CF6" alt="Agent Skill">
  <img src="https://img.shields.io/badge/presets-10-e11d48" alt="10 presets">
  <img src="https://img.shields.io/badge/lang-ID%20%7C%20EN-16a34a" alt="Languages: Indonesian and English">
  <a href="https://github.com/arwanod/ez-logo-intro/stargazers"><img src="https://img.shields.io/github/stars/arwanod/ez-logo-intro?style=flat" alt="GitHub stars"></a>
</p>

<p align="center">
  <img src="assets/previews/hero.gif" alt="EZ Logo Intro demo: the SHUKIRO logo animated with the MaskReveal preset" width="720">
</p>

An Agent Skill and Node scripts that turn a logo into a short motion-graphic intro for
video. The output is MP4, WebM, GIF, or MOV with transparency. It runs on
[Remotion](https://remotion.dev), so every frame is rendered from code and stays sharp at
any size.

Use it with an AI agent (Claude, and other tools that read `SKILL.md`). Ask in English or
Bahasa Indonesia, e.g. *"animate my logo for a YouTube intro"* or *"bikin animasi logo
untuk intro Reels"*. You can also run the scripts yourself.

## Presets

<table>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/StrokeDraw.gif" alt="StrokeDraw" width="360"><br><b><code>StrokeDraw</code></b> · elegant, crafted<br><sub>Outlines draw themselves, then fill with color</sub></td>
    <td align="center" width="50%"><img src="assets/previews/MaskReveal.gif" alt="MaskReveal" width="360"><br><b><code>MaskReveal</code></b> · premium, corporate<br><sub>Icon opens through an iris, letters rise from behind a line</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/PieceByPiece.gif" alt="PieceByPiece" width="360"><br><b><code>PieceByPiece</code></b> · energetic, playful<br><sub>Shapes fly in, spinning, and snap together</sub></td>
    <td align="center" width="50%"><img src="assets/previews/Glitch.gif" alt="Glitch" width="360"><br><b><code>Glitch</code></b> · techy, gaming<br><sub>Flicker, torn slices and RGB split, then it stabilizes</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/ParticleAssemble.gif" alt="ParticleAssemble" width="360"><br><b><code>ParticleAssemble</code></b> · futuristic, magical<br><sub>Dots swirl in, settle on the outline, then fill</sub></td>
    <td align="center" width="50%"><img src="assets/previews/SliceReveal.gif" alt="SliceReveal" width="360"><br><b><code>SliceReveal</code></b> · modern, editorial<br><sub>Strips slide in from alternating sides</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/Spotlight.gif" alt="Spotlight" width="360"><br><b><code>Spotlight</code></b> · cinematic, premium<br><sub>A searchlight sweeps over the dark logo, then lights up</sub></td>
    <td align="center" width="50%"><img src="assets/previews/DropBounce.gif" alt="DropBounce" width="360"><br><b><code>DropBounce</code></b> · playful, friendly<br><sub>Pieces drop, squash and bounce to rest</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="assets/previews/NeonSign.gif" alt="NeonSign" width="360"><br><b><code>NeonSign</code></b> · retro, nightlife<br><sub>Outlines ignite like neon tubes with flicker and glow</sub></td>
    <td align="center" width="50%"><img src="assets/previews/InkBleed.gif" alt="InkBleed" width="360"><br><b><code>InkBleed</code></b> · organic, handmade<br><sub>Ink blots spread with ragged edges to form each shape</sub></td>
  </tr>
</table>

Each preview uses the background that suits the logo best. The SHUKIRO logo is dark and red, so it sits on light paper; `Spotlight`, `NeonSign` and `ParticleAssemble` need a dark background, where the dark parts are recolored to cream.

## Vertical and other aspect ratios

Every preset also works in **vertical 9:16** (Reels, TikTok, Shorts), plus square 1:1 and 4:5 for feeds. The layout adapts to the frame, so the logo is re-framed rather than just cropped. The gallery above is 16:9; below is the same logo in 9:16.

<table>
  <tr>
    <td align="center"><img src="assets/previews/vertical-MaskReveal.gif" alt="MaskReveal 9:16" width="200"><br><sub><code>MaskReveal</code></sub></td>
    <td align="center"><img src="assets/previews/vertical-PieceByPiece.gif" alt="PieceByPiece 9:16" width="200"><br><sub><code>PieceByPiece</code></sub></td>
    <td align="center"><img src="assets/previews/vertical-DropBounce.gif" alt="DropBounce 9:16" width="200"><br><sub><code>DropBounce</code></sub></td>
  </tr>
</table>

```bash
node scripts/render.mjs --preset MaskReveal --aspect 9:16
```
Options: `16:9` (default), `9:16`, `1:1`, `4:5`, `4k`. Or set `"aspect"` in a config file.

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
node scripts/render.mjs --preset InkBleed --format gif      # optimized GIF (needs ffmpeg)
```
For full control, use a config file (see `examples/` and `references/config.md`):
```bash
node scripts/render.mjs --config examples/config.mask-dark.json
```
Ready-made configs in `examples/` (each uses the SHUKIRO logo; swap `"logo"` for yours):

| File | Shows |
|---|---|
| `config.stroke.json` | Solid light background |
| `config.mask-dark.json` | Dark background with `recolor` |
| `config.radial.json` | Radial gradient background with fade-out |
| `config.tagline.json` | Extra tagline line under the logo |
| `config.transparent.json` | Transparent MOV (ProRes 4444) for video editors |
| `config.pieces-vertical.json` | Vertical 9:16 |
| `config.neon.json` | Neon sign on dark |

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
examples/             SHUKIRO logo (shukiro.svg) + example configs
assets/               project logo (light/dark) and the README preview GIFs
```

## Adding a preset
Copy a file in `src/presets/` and export it in `PRESETS` in `src/Root.tsx`. Add its
name to `PRESETS` in `scripts/render.mjs` and document it in `references/presets.md`.

## License
MIT for this repository. **Remotion has its own license**: free for individuals and
organizations of up to 3 people; larger companies need a Remotion Company License. See
[remotion.dev/license](https://remotion.dev/license). Only animate logos you own or have
permission to use.

The SHUKIRO logo (`assets/`, `examples/shukiro.svg`) is the identity of this project and is
not covered by the MIT license, which applies to the code.
