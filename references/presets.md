# Presets

All presets share the same timeline. They **build** the logo over about the first 55% (max
about 3.2 s ÷ `speed`), then **settle** (a slow push-in plus an optional light sweep), then
**hold** the finished logo so the video can cut cleanly to the content.

Pieces enter in this order: **icon → wordmark lines (top to bottom) → tagline**. Within a
group they go left to right, and icon pieces go largest first. The order comes from
`prepare_logo.mjs`.

| Preset | Motion | Mood (EN) | Mood (ID) | Best for | Avoid when |
|---|---|---|---|---|---|
| **StrokeDraw** | Outlines draw themselves in the accent color, then the fill blooms in and the outline dissolves | elegant, crafted, handmade, calm | elegan, artistik, handmade, tenang, mewah | script/serif wordmarks, line icons, ornaments, beauty, wedding, coffee, craft | 250+ pieces (gets noisy) |
| **MaskReveal** | Icon opens through a circular iris while rotating into place. An accent line sweeps under each text line and the letters rise from behind it. Tagline slides in letter by letter | premium, corporate, confident, clean | premium, korporat, profesional, bersih, rapi | icon + wordmark lockups, finance, real estate, agencies, any "safe" choice | — (works for almost everything) |
| **Glitch** | Pieces flicker on, the picture tears into shifted slices with a cyan/magenta RGB split, then stabilizes. One last short burst before the light sweep | techy, edgy, digital | teknologi, edgy, digital | gaming, streaming, tech, music, streetwear, esports | restaurants, weddings, kids, anything gentle or formal |
| **ParticleAssemble** | Dots swirl in from around the logo, settle on every outline, then the solid fill fades in and the dots melt away | futuristic, magical, dreamy | futuristik, magis, impian | tech, AI, beauty/luxury with a dark background, event reveals | very busy logos (dots become noise); light backgrounds with pale logos |
| **SliceReveal** | Logo is cut into 6–10 horizontal strips that slide in from alternating sides and lock into one clean logo | modern, bold, editorial | modern, tegas, editorial | agencies, fashion, media, sport, lockups with a wide wordmark | very thin or delicate script logos (strips cut through hairlines) |
| **Spotlight** | The logo waits dimly in the dark; a soft searchlight sweeps across and reveals it, then the lights come up | cinematic, premium, dramatic | sinematik, premium, dramatis | restaurants, hotels, film/photography, luxury; use a dark background | bright/white backgrounds (the "dark" effect disappears) |
| **DropBounce** | Pieces drop from above, squash on impact and bounce to rest. Icon first, then letters | playful, friendly, fun | ceria, ramah, seru | food, kids, community, apps, retail | formal/corporate, delicate script logos |
| **NeonSign** | Outlines start as unlit glass tubes, ignite one by one with a nervous flicker and a soft glow, then the solid fill fades in | retro, warm, nightlife | retro, hangat, nightlife | cafés, bars, night food, music, signage; use a dark background | light backgrounds; very thin or very detailed logos (glow blurs details) |
| **InkBleed** | Each shape appears like ink on paper: a few wet blots spread out with ragged, wobbly edges until they fill it | organic, handmade, calm | organik, handmade, tenang | batik/kebaya, coffee, crafts, bakeries, calligraphy; use a light/paper background | sharp tech or geometric brands (the wobble contradicts the precision) |
| **PieceByPiece** | Every separate shape flies in, spinning, and snaps together with a springy overshoot and a small "thump" | energetic, playful, bold, techy | energik, ceria, seru, dinamis, gaming | logos with 4–120 separate shapes, kids, sports, gaming, events, YouTube | single-shape logos; very formal brands |

## Choosing quickly
1. The user named a mood → use the table.
2. No mood → take the top pick from the `prepare_logo` report.
3. If it is still unclear, use **MaskReveal** (lowest risk), and offer StrokeDraw as the
   alternative.

## Options that matter per preset
- `shine` (all): light sweep across the finished logo. Turn off for very busy or
  very light logos.
- `accent` (StrokeDraw line color, MaskReveal ring and underline): defaults to the logo's
  most saturated color.
- `seed` (PieceByPiece, Glitch, ParticleAssemble, DropBounce, InkBleed): changes the random motion; try 2–3 seeds if it feels
  clumsy.
- `speed` (all): 0.7–1.4 is the useful range.
