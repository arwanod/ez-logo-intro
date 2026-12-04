import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { IntroProps, Piece } from '../lib/types';
import { Stage, Shine, colorOf, ease, rand, scheduleOffsets, usePlan } from '../lib/stage';

/**
 * Glitch — pieces flicker on, the picture tears into shifted slices with a cyan/magenta
 * RGB split, then stabilizes, with one last short glitch burst. Techy, gaming, streetwear.
 */
export const Glitch: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box } = props.logo;
  const seed = props.seed ?? 7;
  const offsets = scheduleOffsets(pieces, plan.build * 0.85);
  const tick = Math.floor(frame / 2); // glitch "refresh rate" ≈ 15 fps
  const burstAt = plan.end + fps * 0.6;

  const base = interpolate(frame, [plan.start, plan.end + fps * 0.35], [1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out,
  });
  const burst = frame >= burstAt && frame < burstAt + 5 ? 0.7 : 0;
  const g = Math.max(base, burst);

  const visible = (i: number) => {
    const s = plan.start + offsets[i];
    if (frame < s) return false;
    if (frame - s < 6) return rand(seed + i * 5.3 + tick) > 0.45; // flicker on
    return true;
  };

  const draw = (p: Piece, i: number, color?: string) => {
    if (!visible(i)) return null;
    const c = color ?? colorOf(p, props.recolor);
    return (
      <path key={p.id} d={p.d} fill={p.fill ? c : 'none'} stroke={p.stroke ? c : undefined}
        strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} opacity={p.opacity} />
    );
  };

  const M = 12;
  const stripH = box.h / M;
  const defs = Array.from({ length: M }, (_, m) => {
    const top = m === 0 ? box.y - box.h : box.y + m * stripH - 0.3;
    const bottom = m === M - 1 ? box.y + box.h * 2 : box.y + (m + 1) * stripH + 0.3;
    return (
      <clipPath key={m} id={`gl${m}`}>
        <rect x={box.x - box.w} y={top} width={box.w * 3} height={bottom - top} />
      </clipPath>
    );
  });

  const calm = g <= 0.02;
  const split = box.w * 0.022 * g * (0.7 + rand(seed + tick) * 0.6);

  return (
    <Stage props={props} defs={defs}>
      {!calm ? (
        <>
          <g transform={`translate(${-split} 0)`} opacity={0.6 * Math.min(1, g * 1.5)}>
            {pieces.map((p, i) => draw(p, i, '#00e5ff'))}
          </g>
          <g transform={`translate(${split} ${split * 0.25})`} opacity={0.6 * Math.min(1, g * 1.5)}>
            {pieces.map((p, i) => draw(p, i, '#ff2d6f'))}
          </g>
        </>
      ) : null}
      {calm ? (
        <g>{pieces.map((p, i) => draw(p, i))}</g>
      ) : (
        Array.from({ length: M }, (_, m) => {
          const active = rand(seed * 3 + m * 1.7 + tick * 9.1) < 0.2 + 0.4 * g;
          const dx = active ? (rand(seed + m * 4.1 + tick * 2.3) - 0.5) * box.w * 0.16 * g : 0;
          return (
            <g key={m} clipPath={`url(#gl${m})`}>
              <g transform={`translate(${dx} 0)`}>{pieces.map((p, i) => draw(p, i))}</g>
            </g>
          );
        })
      )}
      {props.shine !== false ? <Shine props={props} startFrame={burstAt + 8} dur={fps * 1.0} /> : null}
    </Stage>
  );
};
