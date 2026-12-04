# Config reference

Paths in a config are relative to the config file. CLI flags override config values.

| Key | Type / values | Default | Notes |
|---|---|---|---|
| `preset` | `StrokeDraw` \| `MaskReveal` \| `PieceByPiece` \| `Glitch` \| `ParticleAssemble` \| `SliceReveal` \| `Spotlight` \| `DropBounce` \| `NeonSign` \| `InkBleed` | `StrokeDraw` | CLI `--preset` |
| `logo` | path to `logo.json` (from prepare) **or** `.svg` | `public/logo.json` | An SVG is prepared on the fly. CLI `--logo` |
| `split` | boolean | `true` | Only for on-the-fly SVG. `false` = one piece per original path |
| `aspect` | `16:9` \| `9:16` \| `1:1` \| `4:5` \| `4k` | `16:9` | CLI `--aspect` |
| `size` | `"WIDTHxHEIGHT"` | — | Overrides `aspect`, e.g. `"2560x1440"` |
| `durationInSeconds` | number | `5` | CLI `--duration` |
| `fps` | number | `30` | 24 = cinematic, 60 = very smooth |
| `background` | `{type:"solid",color}` \| `{type:"radial",color,color2}` \| `{type:"transparent"}` | dark radial | `color2` is the center glow |
| `recolor` | `{ "#oldhex": "#newhex" }` | — | Use lowercase 6-digit hex as listed in the report |
| `accent` | hex | most saturated logo color | Stroke, underline and ring color |
| `logoScale` | 0.3–0.9 | `0.6` | Logo size relative to the frame |
| `speed` | number | `1` | Build-up speed multiplier |
| `shine` | boolean | `true` | Light sweep at the end |
| `seed` | number | `7` | Randomness for PieceByPiece |
| `tagline` | `{text, font?, color?, size?, letterSpacing?}` | — | Extra line under the logo. `font` = file inside `public/` (.otf/.ttf/.woff2) |
| `audio` | file inside `public/` | — | Music or SFX; the user must own the rights |
| `fadeOut` | boolean | `false` | Fades to the background in the last 0.5 s |
| `output.format` | `mp4` \| `webm` \| `mov` \| `gif` | `mp4` | CLI `--format`. GIF is optimized with ffmpeg when installed; tune with `output.gifFps` (15) and `output.gifWidth` (720), or `--gif-fps` / `--gif-width` |
| `output.transparent` | boolean | `false` | MOV (ProRes 4444) or WebM with alpha. CLI `--transparent` |
| `output.file` | path | `out/<name>-<preset>.<ext>` | CLI `--out` |

## Example: light, elegant, vertical
```json
{
  "preset": "StrokeDraw",
  "logo": "../public/logo.json",
  "aspect": "9:16",
  "durationInSeconds": 5,
  "background": { "type": "radial", "color": "#F3EDE3", "color2": "#FFFDF8" },
  "logoScale": 0.75
}
```

## Example: dark, transparent-ready, with slogan
```json
{
  "preset": "MaskReveal",
  "logo": "../public/logo.json",
  "background": { "type": "solid", "color": "#111111" },
  "recolor": { "#414042": "#f6f2ea" },
  "tagline": { "text": "Since 2015", "font": "fonts/Brand-Regular.otf", "letterSpacing": 0.3 },
  "output": { "format": "mov", "transparent": true }
}
```
