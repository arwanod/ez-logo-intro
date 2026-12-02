import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import type { IntroProps } from '../lib/types';
import { Stage, Shine, colorOf, ease, pickAccent, prog, scheduleOffsets, usePlan } from '../lib/stage';

/**
 * StrokeDraw — every shape's outline draws itself, then the fill blooms in and
 * the outline dissolves. Elegant; works for almost any logo.
 */
export const StrokeDraw: React.FC<IntroProps> = (props) => {
  const frame = useCurrentFrame();
  const plan = usePlan(props);
  const { pieces, box } = props.logo;
  const drawDur = plan.build * 0.5;
  const offsets = scheduleOffsets(pieces, plan.build - drawDur);
  const sw = Math.max(box.w, box.h) * 0.0032;
  const accent = props.accent ?? pickAccent(props.logo, props.recolor);

  return (
    <Stage props={props}>
      {pieces.map((p, i) => {
        const s = plan.start + offsets[i];
        const draw = prog(frame, s, drawDur, ease.inOut);
        const fillP = prog(frame, s + drawDur * 0.6, drawDur * 0.7, ease.soft);
        const color = colorOf(p, props.recolor);
        const ev = evolvePath(draw, p.d);
        if (draw <= 0) return null;
        return (
          <g key={p.id}>
            {p.fill ? <path d={p.d} fill={color} fillRule={p.fillRule} opacity={fillP * p.opacity} /> : null}
            <path
              d={p.d}
              fill="none"
              stroke={p.fill ? (fillP < 0.5 ? accent : color) : color}
              strokeWidth={p.fill ? sw : p.strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
              opacity={p.fill ? 1 - fillP : p.opacity}
            />
          </g>
        );
      })}
      {props.shine !== false ? <Shine props={props} startFrame={plan.end + plan.fps * 0.15} dur={plan.fps * 1.1} /> : null}
    </Stage>
  );
};
