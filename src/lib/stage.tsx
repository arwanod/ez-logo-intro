import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender } from 'remotion';
import type { Box, IntroProps, Manifest, Piece } from './types';

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo-ish out
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  soft: Easing.bezier(0.33, 1, 0.68, 1),
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Progress 0→1 between two frames with easing. */
export const prog = (frame: number, start: number, dur: number, easing = ease.out) =>
  interpolate(frame, [start, start + Math.max(1, dur)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export const colorOf = (p: Piece, recolor?: Record<string, string>) => {
  const c = p.fill ?? p.stroke ?? '#000000';
  return recolor?.[c] ?? recolor?.[c.toLowerCase()] ?? c;
};

/** Most saturated color of the logo → default accent. */
export const pickAccent = (m: Manifest, recolor?: Record<string, string>) => {
  let best = m.colors[0]?.hex ?? '#ffffff', bestS = -1;
  for (const { hex } of m.colors) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const s = Math.max(r, g, b) - Math.min(r, g, b);
    if (s > bestS) { bestS = s; best = hex; }
  }
  return recolor?.[best] ?? best;
};

/** Seeded random. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Start offsets (in frames, 0..span) per piece: groups (icon → wordmark lines → tagline)
 * enter one after another with overlap; pieces inside a group stagger left→right.
 */
export const scheduleOffsets = (pieces: Piece[], span: number) => {
  const keys: string[] = [];
  for (const p of pieces) {
    const k = `${p.cluster}:${p.row}`;
    if (!keys.includes(k)) keys.push(k);
  }
  const G = keys.length;
  const groupSpan = G > 1 ? span * 0.55 : 0;
  const inner = span - groupSpan;
  const counts: Record<string, number> = {};
  const seen: Record<string, number> = {};
  for (const p of pieces) counts[`${p.cluster}:${p.row}`] = (counts[`${p.cluster}:${p.row}`] ?? 0) + 1;
  return pieces.map((p) => {
    const k = `${p.cluster}:${p.row}`;
    const gi = keys.indexOf(k);
    const idx = (seen[k] = (seen[k] ?? -1) + 1);
    const n = counts[k];
    return (G > 1 ? (gi / (G - 1)) * groupSpan : 0) + (n > 1 ? (idx / (n - 1)) * inner : 0);
  });
};

/** Timing plan shared by all presets: build → settle → hold. */
export const usePlan = (props: IntroProps) => {
  const { durationInFrames, fps } = useVideoConfig();
  const speed = props.speed ?? 1;
  // build-up uses ~55% of the video (but never more than 3.2s / speed), rest is settle + hold
  const build = Math.min(durationInFrames * 0.58, (3.2 * fps) / speed);
  const start = Math.round(0.25 * fps);
  return { fps, total: durationInFrames, start, build, end: start + build };
};

const Bg: React.FC<{ bg: IntroProps['background'] }> = ({ bg }) => {
  if (bg.type === 'transparent') return null;
  if (bg.type === 'radial')
    return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${bg.color2 ?? bg.color} 0%, ${bg.color} 70%)` }} />;
  return <AbsoluteFill style={{ background: bg.color }} />;
};

const useFont = (font?: string) => {
  const [handle] = React.useState(() => (font ? delayRender('font') : null));
  React.useEffect(() => {
    if (!font || handle === null) return;
    const ff = new FontFace('TaglineFont', `url(${staticFile(font)})`);
    ff.load().then((f) => { document.fonts.add(f); continueRender(handle); }).catch(() => continueRender(handle));
  }, [font, handle]);
  return font ? 'TaglineFont' : 'system-ui, sans-serif';
};

/**
 * Stage: background, framing (fits the logo box into the frame), slow push-in,
 * optional tagline, audio and fade-out. Presets render pieces into `children`
 * using the logo's own coordinate system.
 */
export const Stage: React.FC<{ props: IntroProps; children: React.ReactNode; defs?: React.ReactNode; pad?: number }> = ({ props, children, defs, pad = 0.08 }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const plan = usePlan(props);
  const { box } = props.logo;
  const ls = props.logoScale ?? 0.6;
  const hasTag = Boolean(props.tagline?.text);
  const availH = height * (hasTag ? ls * 0.8 : ls);
  const k = Math.min((width * ls) / box.w, availH / box.h);
  const vb: Box = { x: box.x - box.w * pad, y: box.y - box.h * pad, w: box.w * (1 + 2 * pad), h: box.h * (1 + 2 * pad) };
  const push = interpolate(frame, [0, durationInFrames], [0.965, 1.0]);
  const fade = props.fadeOut ? interpolate(frame, [durationInFrames - 0.5 * fps, durationInFrames], [1, 0], { extrapolateLeft: 'clamp' }) : 1;
  const fontFamily = useFont(props.tagline?.font);
  const tagP = prog(frame, plan.end - 0.1 * fps, 0.9 * fps);
  const tagSize = props.tagline?.size ?? Math.round(height * 0.032);

  return (
    <AbsoluteFill>
      <Bg bg={props.background} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: fade, transform: `scale(${push})` }}>
        <svg
          width={vb.w * k}
          height={vb.h * k}
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          style={{ overflow: 'visible' }}
        >
          {defs ? <defs>{defs}</defs> : null}
          {children}
        </svg>
        {hasTag ? (
          <div
            style={{
              marginTop: tagSize * 0.9,
              fontFamily,
              fontSize: tagSize,
              letterSpacing: `${props.tagline?.letterSpacing ?? 0.18}em`,
              paddingLeft: `${props.tagline?.letterSpacing ?? 0.18}em`, // balance trailing letter-spacing
              color: props.tagline?.color ?? pickAccent(props.logo, props.recolor),
              opacity: tagP,
              transform: `translateY(${(1 - tagP) * tagSize * 0.8}px)`,
              textTransform: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {props.tagline!.text}
          </div>
        ) : null}
      </AbsoluteFill>
      {props.audio ? <Audio src={staticFile(props.audio)} /> : null}
    </AbsoluteFill>
  );
};

/** Light sweep across the logo shapes (uses the pieces as the shape). */
export const Shine: React.FC<{ props: IntroProps; startFrame: number; dur: number }> = ({ props, startFrame, dur }) => {
  const frame = useCurrentFrame();
  const { box, pieces } = props.logo;
  const p = prog(frame, startFrame, dur, ease.inOut);
  if (p <= 0 || p >= 1) return null;
  const band = box.w * 0.35;
  const x = box.x - band + p * (box.w + band * 2);
  const id = `shine-${startFrame}`;
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x - band / 2} y1={box.y} x2={x + band / 2} y2={box.y + box.h * 0.35}>
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {pieces.map((pc) => (
        <path key={pc.id} d={pc.d} fill={`url(#${id})`} fillRule={pc.fillRule} />
      ))}
    </g>
  );
};
