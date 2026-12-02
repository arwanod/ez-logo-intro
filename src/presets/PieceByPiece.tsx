import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, rand, scheduleOffsets, usePlan } from '../lib/stage';

/**
 * PieceByPiece — every separate shape flies in from a random direction, spinning,
 * and snaps into place with a springy overshoot. Energetic; needs ≥ 4 pieces.
 */
export const PieceByPiece: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box } = props.logo;
  const seed = props.seed ?? 7;
  const landDur = fps * 0.9;
  const offsets = scheduleOffsets(pieces, Math.max(0, plan.build - landDur));
  const lastLand = plan.start + Math.max(...offsets) + landDur * 0.6;
  const reach = Math.max(box.w, box.h);
  // a tiny "thump" when everything has landed
  const thump = interpolate(frame, [lastLand, lastLand + fps * 0.12, lastLand + fps * 0.45], [1, 1.025, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const cx0 = box.x + box.w / 2, cy0 = box.y + box.h / 2;

  return (
    <Stage props={props}>
      <g transform={`translate(${cx0} ${cy0}) scale(${thump}) translate(${-cx0} ${-cy0})`}>
        {pieces.map((p, i) => {
          const s = plan.start + offsets[i];
          const sp = spring({ frame: frame - s, fps, config: { damping: 13, stiffness: 120, mass: 0.7 } });
          if (frame < s) return null;
          const r1 = rand(seed + i * 3.1), r2 = rand(seed + i * 7.7), r3 = rand(seed + i * 1.3);
          // fly in from outside, roughly away from the logo center
          const base = Math.atan2(p.cy - cy0, p.cx - cx0 || 0.001);
          const ang = base + (r1 - 0.5) * 1.6;
          const dist = reach * (0.35 + r2 * 0.4);
          const dx = Math.cos(ang) * dist * (1 - sp);
          const dy = Math.sin(ang) * dist * (1 - sp);
          const rot = (r3 - 0.5) * 160 * (1 - sp);
          const sc = 0.35 + 0.65 * sp;
          const op = Math.min(1, sp * 2.5) * p.opacity;
          const color = colorOf(p, props.recolor);
          return (
            <g key={p.id} opacity={op}
              transform={`translate(${dx} ${dy}) translate(${p.cx} ${p.cy}) rotate(${rot}) scale(${sc}) translate(${-p.cx} ${-p.cy})`}>
              <path d={p.d} fill={p.fill ? color : 'none'} stroke={p.stroke ? color : undefined} strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} />
            </g>
          );
        })}
      </g>
      {props.shine !== false ? <Shine props={props} startFrame={lastLand + fps * 0.25} dur={fps * 1.1} /> : null}
    </Stage>
  );
};
