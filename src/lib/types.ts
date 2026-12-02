export type Box = { x: number; y: number; w: number; h: number };

export type Piece = {
  id: string;
  d: string;
  fill: string | null;
  fillRule: 'nonzero' | 'evenodd';
  stroke: string | null;
  strokeWidth: number;
  opacity: number;
  bbox: Box;
  cx: number;
  cy: number;
  area: number;
  length: number;
  cluster: number;
  row: number;
  role: 'icon' | 'wordmark' | 'tagline' | 'mixed';
  order: number;
};

export type Manifest = {
  name?: string;
  box: Box;
  aspect: number;
  pieceCount: number;
  colors: { hex: string; share: number; luminance: number }[];
  layout: {
    axis: string;
    clusters: { index: number; role: string; box: Box; rows: { index: number; role: string; box: Box; count: number }[] }[];
  };
  pieces: Piece[];
};

export type Background =
  | { type: 'solid'; color: string }
  | { type: 'radial'; color: string; color2?: string }
  | { type: 'transparent' };

export type IntroProps = {
  logo: Manifest;
  durationInSeconds: number;
  fps: number;
  width: number;
  height: number;
  background: Background;
  /** Map original colors to new ones, e.g. {"#414042": "#ffffff"} for dark backgrounds */
  recolor?: Record<string, string>;
  /** Color for strokes / glints. Defaults to the logo's most saturated color. */
  accent?: string;
  /** Logo size as a fraction of the frame (0.3–0.9). */
  logoScale?: number;
  /** Global speed multiplier for the build-up (1 = default). */
  speed?: number;
  /** Light sweep across the finished logo. */
  shine?: boolean;
  /** Random seed for presets that use randomness. */
  seed?: number;
  /** Optional line of text under the logo (e.g. a slogan). */
  tagline?: { text: string; font?: string; color?: string; size?: number; letterSpacing?: number };
  /** Optional audio file inside public/. */
  audio?: string;
  /** Fade to background at the very end. */
  fadeOut?: boolean;
};
