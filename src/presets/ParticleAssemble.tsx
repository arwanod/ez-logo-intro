import React from 'react';
import { useCurrentFrame } from 'remotion';
import { getPointAtLength } from '@remotion/paths';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, ease, prog, rand, scheduleOffsets, usePlan } from '../lib/stage';

type Particle = { piece: number; tx: number; ty: number; sx: number; sy: number; delay: number; wob: number; size: number };

/**
 * ParticleAssemble — each shape is made of dots that swirl in from around the logo and settle
 * on its outline; then the solid fill fades in and the dots melt away. Futuristic / magical.
 */
export const ParticleAssemble: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, box } = props.logo;
  const seed = props.seed ?? 7;
  const travel = fps * 1.1;
  const spread = fps * 0.35;
  const offsets = scheduleOffsets(pieces, Math.max(0, plan.build - travel - spread));
  const cx0 = box.x + box.w / 2, cy0 = box.y + box.h / 2;
  const reach = Math.max(box.w, box.h);

  // sample points along every outline once (≈ 900 dots in total)
  const particles = React.useMemo(() => {
    const total = pieces.reduce((a, p) => a + p.length, 0);
    const spacing = total / 900;
    const out: Particle[] = [];
    pieces.forEach((p, i) => {
      const K = Math.max(5, Math.min(90, Math.round(p.length / spacing)));
      for (let k = 0; k < K; k++) {
        const pt = getPointAtLength(p.d, (p.length * k) / K);
        if (!pt) continue;
        const r = seed * 17.3 + i * 101 + k * 7.1;
        const ang = rand(r) * Math.PI * 2;
        const dist = reach * (0.55 + rand(r + 1) * 0.8);
        out.push({
          piece: i, tx: pt.x, ty: pt.y,
          sx: cx0 + Math.cos(ang) * dist, sy: cy0 + Math.sin(ang) * dist * 0.75,
          delay: rand(r + 2), wob: (rand(r + 3) - 0.5) * 2, size: reach * (0.0032 + rand(r + 4) * 0.0035),
        });
      }
    });
    return out;
  }, [pieces, seed, reach, cx0, cy0]);

  const fillStart = (i: number) => plan.start + offsets[i] + spread + travel * 0.85;
  const lastFill = fillStart(pieces.length - 1);

  return (
    <Stage props={props}>
      {pieces.map((p, i) => {
        const fp = prog(frame, fillStart(i), fps * 0.55, ease.soft);
        if (fp <= 0) return null;
        const c = colorOf(p, props.recolor);
        return (
          <path key={p.id} d={p.d} fill={p.fill ? c : 'none'} stroke={p.stroke ? c : undefined}
            strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} opacity={fp * p.opacity} />
        );
      })}
      {particles.map((q, j) => {
        const s = plan.start + offsets[q.piece] + q.delay * spread;
        const t = prog(frame, s, travel, ease.out);
        if (t <= 0) return null;
        const fp = prog(frame, fillStart(q.piece), fps * 0.55, ease.soft);
        if (fp >= 1) return null;
        const dx = q.tx - q.sx, dy = q.ty - q.sy;
        const len = Math.hypot(dx, dy) || 1;
        const w = Math.sin(t * Math.PI) * q.wob * len * 0.25;
        const x = q.sx + dx * t + (-dy / len) * w;
        const y = q.sy + dy * t + (dx / len) * w;
        const p = pieces[q.piece];
        return (
          <circle key={j} cx={x} cy={y} r={q.size * (1 + (1 - t) * 0.8)} fill={colorOf(p, props.recolor)}
            opacity={Math.min(1, t * 4) * (1 - fp)} />
        );
      })}
      {props.shine !== false ? <Shine props={props} startFrame={lastFill + fps * 0.5} dur={fps * 1.1} /> : null}
    </Stage>
  );
};
