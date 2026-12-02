# Preparing a logo file

## What works best
- SVG exported from Illustrator, Figma, Inkscape or Affinity.
- **Text converted to outlines** (Illustrator: Type → Create Outlines; Figma: Outline
  stroke / Flatten; Inkscape: Path → Object to Path).
- Each meaningful part as its own shape (icon, each letter). Compound paths are fine: the
  prepare script splits them into islands (outer shape + its holes).
- Flat colors. Gradients are reduced to their first color.

## What breaks or gets skipped
| In the SVG | Result | Fix |
|---|---|---|
| `<text>` | skipped | convert to outlines |
| `<image>` (embedded PNG) | skipped | use the real vector |
| `<use>` / symbols | skipped | expand/ungroup symbols before export |
| clip paths / masks | ignored (shape shows unclipped) | Illustrator: Object → Expand / Pathfinder |
| strokes on text/icons | kept as strokes | fine. For exact look, Outline Stroke |
| overlapping shapes with white "cut-outs" | white parts become visible pieces | make real holes (Pathfinder → Minus Front) |

## Illustrator export settings
File → Export → Export As → SVG. Styling: *Internal CSS* or *Presentation attributes*
(both are fine). Font: *Convert to outline*. Images: *Embed* (but avoid images).
Object IDs: *Layer names*. Decimal: 2–3. Responsive: on.

## Only have a PNG/JPG?
`bash scripts/vectorize.sh logo.png [threshold] [#color]` traces it to a **single-color**
SVG with potrace. Use a large, sharp image on a plain background. For multi-color logos,
trace each color separately in Illustrator/Inkscape (or ask the client for the vector).

## Checking the result
Run `prepare_logo.mjs` and read the report:
- Piece count far higher than expected → the logo was traced or is very detailed. Use
  `--no-split` or StrokeDraw/MaskReveal.
- Layout shows `mixed` → the script could not separate icon from text. MaskReveal still
  works. PieceByPiece just treats everything as one group.
