import React from 'react';
import { CalculateMetadataFunction, Composition } from 'remotion';
import type { IntroProps, Manifest } from './lib/types';
import { StrokeDraw } from './presets/StrokeDraw';
import { MaskReveal } from './presets/MaskReveal';
import { PieceByPiece } from './presets/PieceByPiece';
import { Glitch } from './presets/Glitch';
import { ParticleAssemble } from './presets/ParticleAssemble';
import { SliceReveal } from './presets/SliceReveal';
import { Spotlight } from './presets/Spotlight';
import { DropBounce } from './presets/DropBounce';
import { NeonSign } from './presets/NeonSign';
import { InkBleed } from './presets/InkBleed';
// Written by scripts/prepare_logo.mjs — the logo you prepared last (Studio preview).
import currentLogo from './generated/current-logo.json';

export const PRESETS = { StrokeDraw, MaskReveal, PieceByPiece, Glitch, ParticleAssemble, SliceReveal, Spotlight, DropBounce, NeonSign, InkBleed } as const;

const defaults: IntroProps = {
  logo: currentLogo as unknown as Manifest,
  durationInSeconds: 5,
  fps: 30,
  width: 1920,
  height: 1080,
  background: { type: 'radial', color: '#0f0f12', color2: '#24242b' },
  logoScale: 0.6,
  speed: 1,
  shine: true,
  seed: 7,
};

const calculateMetadata: CalculateMetadataFunction<IntroProps> = ({ props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durationInSeconds * props.fps)),
  fps: props.fps,
  width: props.width,
  height: props.height,
});

export const Root: React.FC = () => (
  <>
    {Object.entries(PRESETS).map(([id, Comp]) => (
      <Composition
        key={id}
        id={id}
        component={Comp as React.FC<any>}
        defaultProps={defaults as any}
        calculateMetadata={calculateMetadata as any}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
    ))}
  </>
);
