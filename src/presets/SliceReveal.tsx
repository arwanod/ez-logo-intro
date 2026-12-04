import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, ease, prog, usePlan } from '../lib/stage';

/**
 * SliceReveal — the finished logo is cut into horizontal strips that slide in from
 * alternating sides and lock together into one clean logo. Modern, bold, editorial.
 */
export const SliceReveal: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box, aspect } = props.logo;
  const N = aspect > 2.2 ? 6 : aspect < 0.9 ? 10 : 8;
  const slot = plan.build * 0.55;
  const stagger = (plan.build - slot) / Math.max(1, N - 1);
  const done = plan.start + (N - 1) * stagger + slot;
  const stripH = box.h / N;
  const reach = box.w * 1.7;

  const logo = (
    <>
      {pieces.map((p) => {
        const c = colorOf(p, props.recolor);
        return (
          <path key={p.id} d={p.d} fill={p.fill ? c : 'none'} stroke={p.stroke ? c : undefined}
            strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} opacity={p.opacity} />
        );
      })}
    </>
  );

  const finished = frame >= done;
  const defs = Array.from({ length: N }, (_, m) => {
    const top = m === 0 ? box.y - box.h : box.y + m * stripH - 0.4;
    const bottom = m === N - 1 ? box.y + box.h * 2 : box.y + (m + 1) * stripH + 0.4;
    return (
      <clipPath key={m} id={`slice${m}`}>
        <rect x={box.x - box.w * 2.5} y={top} width={box.w * 6} height={bottom - top} />
      </clipPath>
    );
  });

  return (
    <Stage props={props} defs={defs}>
      {finished ? (
        logo
      ) : (
        Array.from({ length: N }, (_, m) => {
          const s = plan.start + m * stagger;
          const t = prog(frame, s, slot, ease.out);
          if (t <= 0) return null;
          const dir = m % 2 === 0 ? -1 : 1;
          const dx = dir * reach * (1 - t);
          return (
            <g key={m} clipPath={`url(#slice${m})`}>
              <g transform={`translate(${dx} 0)`}>{logo}</g>
            </g>
          );
        })
      )}
      {props.shine !== false ? <Shine props={props} startFrame={done + fps * 0.1} dur={fps * 1.1} /> : null}
    </Stage>
  );
};
