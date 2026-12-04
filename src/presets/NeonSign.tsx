import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, ease, prog, rand, scheduleOffsets, usePlan } from '../lib/stage';

const mixWhite = (hex: string, k: number) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${c.map((v) => Math.round(v + (255 - v) * k)).join(',')})`;
};

/**
 * NeonSign — the outlines start as unlit glass tubes, then ignite one after another with a
 * nervous flicker and a soft glow; finally the solid fill fades in. Warm, retro, nightlife.
 * Looks best on dark backgrounds.
 */
export const NeonSign: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box } = props.logo;
  const seed = props.seed ?? 7;
  const reach = Math.max(box.w, box.h);
  const sw = reach * 0.0075;
  const flick = fps * 0.45;
  const offsets = scheduleOffsets(pieces, Math.max(0, plan.build - flick));
  const fillStart = plan.end + fps * 0.1;
  const fillP = prog(frame, fillStart, fps * 0.8, ease.soft);

  const power = (i: number) => {
    const f = frame - (plan.start + offsets[i]);
    if (f < 0) return 0;
    if (f < flick) return rand(seed + i * 3.3 + frame * 1.7) > 0.5 ? 1 : 0.2;
    return 0.95 + 0.05 * Math.sin(frame * 0.9 + i);
  };

  const region = { x: box.x - reach * 0.3, y: box.y - reach * 0.3, width: box.w + reach * 0.6, height: box.h + reach * 0.6 };
  const defs = (
    <>
      <filter id="neon-wide" filterUnits="userSpaceOnUse" {...region}>
        <feGaussianBlur stdDeviation={reach * 0.02} />
      </filter>
      <filter id="neon-tight" filterUnits="userSpaceOnUse" {...region}>
        <feGaussianBlur stdDeviation={reach * 0.007} />
      </filter>
    </>
  );

  const stroke = (p: (typeof pieces)[number], width: number, color: string, opacity: number) => (
    <path key={p.id} d={p.d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />
  );
  const glowFade = 1 - 0.45 * fillP;

  return (
    <Stage props={props} defs={defs}>
      {/* unlit glass tubes */}
      <g>{pieces.map((p) => stroke(p, sw * 0.7, colorOf(p, props.recolor), 0.16 * (1 - fillP)))}</g>
      {/* soft outer glow + tight glow */}
      <g filter="url(#neon-wide)">
        {pieces.map((p, i) => stroke(p, sw * 3, colorOf(p, props.recolor), power(i) * 0.85 * glowFade))}
      </g>
      <g filter="url(#neon-tight)">
        {pieces.map((p, i) => stroke(p, sw * 1.6, colorOf(p, props.recolor), power(i) * 0.9 * glowFade))}
      </g>
      {/* solid fill arrives last */}
      {pieces.map((p) =>
        fillP > 0 && p.fill ? (
          <path key={p.id} d={p.d} fill={colorOf(p, props.recolor)} fillRule={p.fillRule} opacity={fillP * p.opacity} />
        ) : null,
      )}
      {/* bright tube core */}
      <g>
        {pieces.map((p, i) => stroke(p, sw * 0.65, mixWhite(colorOf(p, props.recolor), 0.65), power(i) * (1 - fillP)))}
      </g>
      {props.shine !== false ? <Shine props={props} startFrame={fillStart + fps * 0.6} dur={fps * 1.0} /> : null}
    </Stage>
  );
};
