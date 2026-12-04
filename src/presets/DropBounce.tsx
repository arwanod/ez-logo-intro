import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, rand, scheduleOffsets, usePlan } from '../lib/stage';

/**
 * DropBounce — every piece drops from above, hits the "floor" (its final position), squashes
 * a little and bounces to rest. Playful and friendly; icon lands first, then the letters.
 */
export const DropBounce: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box } = props.logo;
  const seed = props.seed ?? 7;
  const fall = fps * 1.05;
  const offsets = scheduleOffsets(pieces, Math.max(0, plan.build - fall));
  const lastLand = plan.start + Math.max(...offsets) + fall * 0.9;

  return (
    <Stage props={props}>
      {pieces.map((p, i) => {
        const s = plan.start + offsets[i];
        if (frame < s) return null;
        const t = interpolate(frame, [s, s + fall], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const b = Easing.bounce(t); // 0→1 with floor bounces
        // icon falls from high above; letters fall only from just above their own line (don't cross the icon)
        const drop = p.role === 'icon' ? box.h * (0.85 + rand(seed + i * 2.7) * 0.35) : Math.max(p.bbox.h * 3, box.h * 0.22) * (0.9 + rand(seed + i * 2.7) * 0.3);
        const dy = -drop * (1 - b);
        // squash right at first impact (bounce() first reaches 1 near t ≈ 0.36)
        const sq = 0.14 * Math.exp(-(((t - 0.38) / 0.05) ** 2));
        const rot = (rand(seed + i * 9.1) - 0.5) * 24 * (1 - Math.min(1, t * 2.6));
        const bx = p.cx, by = p.bbox.y + p.bbox.h;
        const c = colorOf(p, props.recolor);
        return (
          <g key={p.id} opacity={Math.min(1, t * 10) * p.opacity}
            transform={`translate(0 ${dy}) translate(${bx} ${by}) scale(${1 + sq * 0.7} ${1 - sq}) rotate(${rot}) translate(${-bx} ${-by})`}>
            <path d={p.d} fill={p.fill ? c : 'none'} stroke={p.stroke ? c : undefined}
              strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} />
          </g>
        );
      })}
      {props.shine !== false ? <Shine props={props} startFrame={lastLand + fps * 0.2} dur={fps * 1.1} /> : null}
    </Stage>
  );
};
