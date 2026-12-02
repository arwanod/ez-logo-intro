# Motion principles for logo intros

Use these when tuning presets or writing a new one.

- **Length.** 3–6 s total. The logo should be fully readable by about 60% of the duration
  and held still for at least 1 s at the end, so editors can cut or crossfade.
- **One idea.** Each intro does one thing well (draw, reveal, assemble) plus at most one
  finishing touch (light sweep, small thump). Stacking effects looks cheap.
- **Easing.** Things entering use ease-out (fast start, gentle landing). Things travelling
  across the frame use ease-in-out. Never use linear motion for visible movement.
  Springs suit playful brands; bezier curves suit formal ones.
- **Stagger.** Offset similar elements by 1–3 frames each. Order follows reading: icon
  first, then name, then tagline.
- **Overshoot.** A small overshoot (2–5%) gives weight. More than that feels rubbery unless
  the brand is playful.
- **Hierarchy.** The icon may get the most dramatic motion. Text should mostly rise, fade
  or wipe, because spinning letters are hard to read.
- **Contrast and safe area.** Keep the logo inside the central 80% for 9:16 (UI overlays
  on Reels/TikTok) and about 90% for 16:9.
- **Frame rate.** 30 fps by default. 60 fps for very fast motion. 24 fps for a film look
  (lower `speed` slightly).
- **Sound.** A whoosh on the main movement and a soft hit when the logo locks in sell the
  motion. Sync the hit to the end of the build (`plan.end` in code).
