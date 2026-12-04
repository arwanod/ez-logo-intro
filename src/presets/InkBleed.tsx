import React from 'react';
import { Easing, useCurrentFrame } from 'remotion';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, prog, rand, scheduleOffsets, usePlan } from '../lib/stage';

/**
 * InkBleed — each shape appears like ink dropped on paper: a few wet blots spread out with
 * ragged, wobbly edges until they fill the shape. Organic, handmade, calm.
 * Best on light/paper-like backgrounds.
 */
export const InkBleed: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box } = props.logo;
  const seed = props.seed ?? 7;
  const reach = Math.max(box.w, box.h);
  const spreadDur = fps * 1.6;
  const spreadEase = Easing.bezier(0.45, 0.05, 0.3, 1); // starts wet and slow, then spreads
  const offsets = scheduleOffsets(pieces, Math.max(0, plan.build - spreadDur));
  const lastDone = plan.start + Math.max(...offsets) + spreadDur;

  const freq = 1 / (reach * 0.07);
  const defs: React.ReactNode[] = [
    <filter key="ink" id="ink-edge" x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={3} seed={Math.round(seed) % 100} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={reach * 0.07} xChannelSelector="R" yChannelSelector="G" />
    </filter>,
  ];

  const nodes: React.ReactNode[] = [];
  pieces.forEach((p, i) => {
    const s = plan.start + offsets[i];
    const t = prog(frame, s, spreadDur, spreadEase);
    if (t <= 0) return;
    const c = colorOf(p, props.recolor);
    const shape = (
      <path d={p.d} fill={p.fill ? c : 'none'} stroke={p.stroke ? c : undefined}
        strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} opacity={p.opacity} />
    );
    if (t >= 1) {
      nodes.push(<g key={p.id}>{shape}</g>);
      return;
    }
    const b = p.bbox;
    const R = Math.hypot(b.w, b.h) * 0.62;
    const pad = R * 0.4;
    const blots = [0, 1, 2, 3].map((k) => {
      const r = seed * 11.3 + i * 31 + k * 5.7;
      const delay = k === 0 ? 0 : rand(r) * 0.35;
      const kt = Math.max(0, Math.min(1, (t - delay) / (1 - delay * 0.6)));
      const cx = k === 0 ? p.cx : b.x + rand(r + 1) * b.w;
      const cy = k === 0 ? p.cy : b.y + rand(r + 2) * b.h;
      return <circle key={k} cx={cx} cy={cy} r={R * (k === 0 ? 1.05 : 0.8) * kt} fill="#fff" />;
    });
    defs.push(
      <mask key={`m${i}`} id={`ink${i}`} maskUnits="userSpaceOnUse" x={b.x - pad} y={b.y - pad} width={b.w + pad * 2} height={b.h + pad * 2}>
        <g filter="url(#ink-edge)">{blots}</g>
      </mask>,
    );
    nodes.push(
      <g key={p.id} mask={`url(#ink${i})`}>
        {shape}
      </g>,
    );
  });

  return (
    <Stage props={props} defs={defs}>
      {nodes}
      {props.shine !== false ? <Shine props={props} startFrame={lastDone + fps * 0.15} dur={fps * 1.1} /> : null}
    </Stage>
  );
};
