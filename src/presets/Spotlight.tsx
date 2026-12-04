import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, ease, prog, usePlan } from '../lib/stage';

/**
 * Spotlight — the logo waits in the dark; a soft searchlight sweeps across it and reveals
 * it piece by piece, then the lights come up and the whole logo glows in. Cinematic, premium.
 * Looks best on dark backgrounds.
 */
export const Spotlight: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box } = props.logo;
  const reach = Math.max(box.w, box.h);
  const cy = box.y + box.h / 2;

  const sweep = prog(frame, plan.start, plan.build * 0.8, ease.inOut); // 0→1 across the logo
  const lights = prog(frame, plan.start + plan.build * 0.7, plan.build * 0.45, ease.soft); // base light comes up
  const grow = prog(frame, plan.start + plan.build * 0.55, plan.build * 0.6, ease.inOut); // final expansion

  const x = box.x - box.w * 0.15 + sweep * box.w * 1.3;
  const y = cy + Math.sin(sweep * Math.PI) * -box.h * 0.12;
  const r = reach * (0.28 + 0.12 * Math.sin(sweep * Math.PI)) + grow * reach * 1.4;
  const spotOpacity = interpolate(frame, [plan.start - 4, plan.start + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dim = 0.1 + lights * 0.9;

  const logo = (op: number) => (
    <g opacity={op}>
      {pieces.map((p) => {
        const c = colorOf(p, props.recolor);
        return (
          <path key={p.id} d={p.d} fill={p.fill ? c : 'none'} stroke={p.stroke ? c : undefined}
            strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} opacity={p.opacity} />
        );
      })}
    </g>
  );

  const defs = (
    <>
      <radialGradient id="spot-grad" gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0.85" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <mask id="spot-mask" maskUnits="userSpaceOnUse" x={box.x - box.w} y={box.y - box.h} width={box.w * 3} height={box.h * 3}>
        <rect x={box.x - box.w} y={box.y - box.h} width={box.w * 3} height={box.h * 3} fill="#000" />
        <circle cx={x} cy={y} r={r} fill="url(#spot-grad)" opacity={spotOpacity} />
      </mask>
      <radialGradient id="spot-glow" gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r * 1.1}>
        <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
    </>
  );

  return (
    <Stage props={props} defs={defs}>
      <circle cx={x} cy={y} r={r * 1.1} fill="url(#spot-glow)" opacity={spotOpacity * (1 - lights)} />
      {logo(dim)}
      <g mask="url(#spot-mask)">{logo(1)}</g>
      {props.shine !== false ? <Shine props={props} startFrame={plan.end + fps * 0.3} dur={fps * 1.1} /> : null}
    </Stage>
  );
};
