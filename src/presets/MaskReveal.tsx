import React from 'react';
import { spring, useCurrentFrame } from 'remotion';
import type { IntroProps, Piece } from '../lib/types';
import { Stage, Shine, colorOf, ease, pickAccent, prog, usePlan } from '../lib/stage';

/**
 * MaskReveal — the icon opens through a circular iris while turning into place,
 * an accent line sweeps under each text line and the letters rise from behind it,
 * the tagline fades in letter by letter, then a light sweep. Premium / corporate.
 */
export const MaskReveal: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { fps } = plan;
  const { pieces, layout } = props.logo;
  const accent = props.accent ?? pickAccent(props.logo, props.recolor);
  const uid = 'mr';

  const draw = (p: Piece, extra?: React.SVGProps<SVGPathElement>) => (
    <path key={p.id} d={p.d} fill={p.fill ? colorOf(p, props.recolor) : 'none'} stroke={p.stroke ? colorOf(p, props.recolor) : undefined}
      strokeWidth={p.strokeWidth || undefined} fillRule={p.fillRule} opacity={p.opacity} {...extra} />
  );

  // build the list of groups in reveal order
  const groups: { kind: 'icon' | 'line' | 'tag'; cluster: number; row: number; box: { x: number; y: number; w: number; h: number } }[] = [];
  const iconFirst = [...layout.clusters].sort((a, b) => (a.role === 'icon' ? -1 : b.role === 'icon' ? 1 : a.index - b.index));
  for (const c of iconFirst) {
    if (c.role === 'icon') groups.push({ kind: 'icon', cluster: c.index, row: 0, box: c.box });
    else for (const r of c.rows) groups.push({ kind: r.role === 'tagline' ? 'tag' : 'line', cluster: c.index, row: r.index, box: r.box });
  }
  const G = groups.length;
  const slot = plan.build / Math.max(1, G * 0.7 + 0.3);

  const defs: React.ReactNode[] = [];
  const layers: React.ReactNode[] = [];
  groups.forEach((g, gi) => {
    const s = plan.start + gi * slot * 0.7;
    const ps = pieces.filter((p) => p.cluster === g.cluster && (g.kind === 'icon' || p.row === g.row));
    const { x, y, w, h } = g.box;
    if (g.kind === 'icon') {
      const cx = x + w / 2, cy = y + h / 2;
      const iris = prog(frame, s, Math.min(slot * 1.1, fps * 1.4), ease.out);
      const sp = spring({ frame: frame - s, fps, config: { damping: 18, mass: 0.9 } });
      const R = Math.hypot(w, h) / 2 * 1.05;
      defs.push(<clipPath key={`c${gi}`} id={`${uid}${gi}`}><circle cx={cx} cy={cy} r={R * iris} /></clipPath>);
      layers.push(
        <g key={gi} clipPath={`url(#${uid}${gi})`}>
          <g transform={`translate(${cx} ${cy}) rotate(${(1 - sp) * -14}) scale(${0.82 + 0.18 * sp}) translate(${-cx} ${-cy})`}>
            {ps.map((p) => draw(p))}
          </g>
        </g>,
      );
      // thin accent ring that expands with the iris and fades
      const ringO = iris > 0 && iris < 1 ? Math.sin(iris * Math.PI) : 0;
      layers.push(<circle key={`ring${gi}`} cx={cx} cy={cy} r={R * iris} fill="none" stroke={accent} strokeWidth={R * 0.012} opacity={ringO * 0.9} />);
    } else if (g.kind === 'line') {
      const line = prog(frame, s, slot * 0.6, ease.inOut);
      const lineOut = prog(frame, s + slot * 0.9, slot * 0.6, ease.inOut);
      const padX = h * 0.1;
      defs.push(<clipPath key={`c${gi}`} id={`${uid}${gi}`}><rect x={x - padX} y={y - h * 0.5} width={w + padX * 2} height={h * 1.5 + h * 0.02} /></clipPath>);
      const sorted = [...ps].sort((a, b) => a.bbox.x - b.bbox.x);
      layers.push(
        <g key={gi} clipPath={`url(#${uid}${gi})`}>
          {sorted.map((p, i) => {
            const t = prog(frame, s + slot * 0.25 + (i / Math.max(1, sorted.length - 1)) * slot * 0.45, slot * 0.75, ease.out);
            return <g key={p.id} transform={`translate(0 ${(1 - t) * h * 1.1})`}>{draw(p)}</g>;
          })}
        </g>,
      );
      // baseline ≈ median bottom of the letters (ignores descenders)
      const bottoms = sorted.map((p) => p.bbox.y + p.bbox.h).sort((a, b) => a - b);
      const baseline = bottoms[Math.floor(bottoms.length / 2)];
      const lw = h * 0.025;
      layers.push(
        <rect key={`l${gi}`} x={x + w * lineOut} y={baseline + lw * 1.5} width={Math.max(0, w * (line - lineOut))} height={lw} fill={accent} />,
      );
    } else {
      const sorted = [...ps].sort((a, b) => a.bbox.x - b.bbox.x);
      layers.push(
        <g key={gi}>
          {sorted.map((p, i) => {
            const t = prog(frame, s + (i / Math.max(1, sorted.length - 1)) * slot * 0.8, slot * 0.6, ease.soft);
            return <g key={p.id} opacity={t} transform={`translate(${(1 - t) * -h * 0.6} 0)`}>{draw(p)}</g>;
          })}
        </g>,
      );
    }
  });

  return (
    <Stage props={props} defs={defs}>
      {layers}
      {props.shine !== false ? <Shine props={props} startFrame={plan.end + fps * 0.2} dur={fps * 1.1} /> : null}
    </Stage>
  );
};
