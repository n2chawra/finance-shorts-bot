/**
 * The home kit's light and depth (owner, 2026-12-29: "like technical visualization rather than interestingly visual").
 *
 * A room is drawn in its daylight colours, then lit: one `Grade` multiplies the whole frame down to the hour (night blue,
 * dawn rose, a lamp's amber), and lights are added back on top of it, screen-blended (`Pool` on a floor, `Shaft` from a
 * window, the flat kit's `Glow` for lamps). A cut-open part stays at full brightness by passing its outline as a `hole`.
 * Things touch the floor with a `ContactShadow`; big flat surfaces get a `Grain`.
 *
 *   <Kitchen … />  …people, water…  <Grade color={NIGHT} k={0.78} holes={[open]} />  <Shaft … />  <Pool … />
 */
import React, { useId } from "react";
import { useFrameSize } from "../kit";
import { specks } from "../house";

export const NIGHT = "#273a7a";
export const DEEP_NIGHT = "#1b2a66";
export const DAWN = "#f0a59a";
export const DUSK_LAMP = "#ffcf8a";
export const MOON = "#bcd2ff";
export const LAMP = "#ffb861";

const hex = (c: string) => { const n = parseInt(c.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const; };
/** Mix two hex colours: `k` 0 = a, 1 = b. */
export const mix = (a: string, b: string, k: number): string => {
  const x = hex(a), y = hex(b), q = Math.max(0, Math.min(1, k));
  return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * q).toString(16).padStart(2, "0")).join("")}`;
};
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** The hour's colour laid over everything drawn before it (multiply). `holes` are closed SVG paths left at full
 * brightness (a wall peeled open, a lens). Draw the lights after it. */
export const Grade: React.FC<{ color?: string; k?: number; holes?: string[]; x?: number; y?: number; w?: number; h?: number }> = ({ color = NIGHT, k = 0.75, holes = [], x = -2000, y = -2000, w = 5080, h = 5920 }) =>
  k <= 0.002 ? null : (
    <path d={`M${x},${y} h${w} v${h} h${-w} Z ${holes.join(" ")}`} fillRule="evenodd" fill={color} opacity={Math.min(1, k)} style={{ mixBlendMode: "multiply" }} data-probe="skip" />
  );

/** Light lying on a floor or wall: a four-cornered patch (a window's shape thrown across the boards), soft-edged,
 * screen-blended. `pts` clockwise from the corner nearest the light; it fades toward the last two. */
export const Pool: React.FC<{ pts: [number, number][]; color?: string; o?: number; blur?: number; bars?: number }> = ({ pts, color = MOON, o = 0.5, blur = 14, bars = 0 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (o <= 0.002) return null;
  const [a, b, c, d] = pts as [[number, number], [number, number], [number, number], [number, number]];
  const at = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={o} data-probe="skip">
      <defs>
        <filter id={`pb${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter>
        <linearGradient id={`pg${id}`} gradientUnits="userSpaceOnUse" x1={(a[0] + b[0]) / 2} y1={(a[1] + b[1]) / 2} x2={(c[0] + d[0]) / 2} y2={(c[1] + d[1]) / 2}>
          <stop offset="0" stopColor={color} stopOpacity="0.95" /><stop offset="1" stopColor={color} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <g filter={`url(#pb${id})`}>
        <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={`url(#pg${id})`} />
        {/* the window's bars as shadows across the patch */}
        {Array.from({ length: bars }, (_, i) => {
          const u = (i + 1) / (bars + 1), p = at(a, b, u), q = at(d, c, u);
          return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#000" strokeWidth={16} opacity={0.85} />;
        })}
      </g>
    </g>
  );
};

/** A shaft of light through the air from a window (or a lamp's cone): a soft wedge from `from` (two points, the
 * opening) to `to` (two points, where it lands). */
export const Shaft: React.FC<{ from: [[number, number], [number, number]]; to: [[number, number], [number, number]]; color?: string; o?: number }> = ({ from, to, color = MOON, o = 0.16 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (o <= 0.002) return null;
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={o} data-probe="skip">
      <defs>
        <linearGradient id={`sg${id}`} gradientUnits="userSpaceOnUse" x1={from[0][0]} y1={from[0][1]} x2={to[0][0]} y2={to[0][1]}>
          <stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="1" stopColor={color} stopOpacity="0.15" />
        </linearGradient>
        <filter id={`sb${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>
      <polygon filter={`url(#sb${id})`} points={[from[0], from[1], to[1], to[0]].map((p) => p.join(",")).join(" ")} fill={`url(#sg${id})`} />
    </g>
  );
};

/** The soft dark under a thing where it meets the floor. */
export const ContactShadow: React.FC<{ x: number; y: number; rx: number; ry?: number; o?: number }> = ({ x, y, rx, ry, o = 0.38 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g data-probe="skip">
      <defs><radialGradient id={`cs${id}`}><stop offset="0" stopColor="#0a0a1e" stopOpacity="1" /><stop offset="0.6" stopColor="#0a0a1e" stopOpacity="0.5" /><stop offset="1" stopColor="#0a0a1e" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.22} fill={`url(#cs${id})`} opacity={o} />
    </g>
  );
};

/** A fine speckle over a flat surface (plaster, paint, concrete), so it never reads as a flat fill. */
export const Grain: React.FC<{ x: number; y: number; w: number; h: number; seed?: string; n?: number; color?: string; o?: number }> = ({ x, y, w, h, seed = "grain", n = 160, color = "#000000", o = 0.07 }) => (
  <path d={specks(seed, n, x, y, w, h)} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={o} data-probe="skip" />
);

/** Parallax for a camera looking at (cx, cy): a layer `depth` away shifts against the pan (depth 1 = the action's own
 * plane, 0.5 = far behind it, 1.4 = in front of it). Wrap a layer: `<g transform={parallax(c, 0.5)}>`. */
export const parallax = (c: { cx: number; cy: number }, depth: number, base?: [number, number], frame: [number, number] = [540, 960]): string => {
  const [bx, by] = base ?? frame;
  return `translate(${(c.cx - bx) * (1 - depth)} ${(c.cy - by) * (1 - depth) * 0.6})`;
};

/** Out-of-focus things close to the lens (a chair back, a door frame, a branch): `children` blurred and darkened, so the
 * action sits behind something. Use with `parallax(c, 1.4)`. */
export const Foreground: React.FC<{ blur?: number; dark?: number; children: React.ReactNode }> = ({ blur = 7, dark = 0.55, children }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g data-probe="skip">
      <defs>
        <filter id={`fg${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={blur} />
          <feColorMatrix type="matrix" values={`${1 - dark} 0 0 0 0  0 ${1 - dark} 0 0 0  0 0 ${1 - dark * 0.8} 0 0.02  0 0 0 1 0`} />
        </filter>
      </defs>
      <g filter={`url(#fg${id})`}>{children}</g>
    </g>
  );
};

/** A whole-frame wash of colour for a mood (dawn rose from the top, a lamp's amber): a soft gradient, screen-blended. */
export const Wash: React.FC<{ color: string; o?: number; from?: "top" | "bottom" | "left" | "right" }> = ({ color, o = 0.25, from = "top" }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { w, h } = useFrameSize();
  if (o <= 0.002) return null;
  const v = from === "top" || from === "bottom";
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={o} data-probe="skip">
      <defs><linearGradient id={`ws${id}`} x1={from === "right" ? 1 : 0} y1={from === "bottom" ? 1 : 0} x2={v ? 0 : from === "right" ? 0 : 1} y2={v ? (from === "bottom" ? 0 : 1) : 0}>
        <stop offset="0" stopColor={color} stopOpacity="1" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <rect x={-w} y={-h} width={w * 3} height={h * 3} fill={`url(#ws${id})`} />
    </g>
  );
};
