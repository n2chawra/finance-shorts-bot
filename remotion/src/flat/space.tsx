// Space things on the flat kit (2026-12-07, for v-20261207-11, Point Nemo): a capsule falling through the air
// with a fiery trail, the space station with its truss and solar wings, a spacecraft wreck on the sea floor, a
// splash, and a small submarine. Each is a pure function of its props (`t` = the story clock for idle life).
import React from "react";
import { INK, shade } from "./kit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * A spacecraft (a cargo capsule: a cone with a heat shield and a solar panel stub) at (`x`, `y`), nose along
 * `angle` (degrees, 0 = pointing right). `burn` 0..1 grows a fiery plasma trail behind it and a glow on the
 * shield; `t` flickers the flames. `s` is its length in pixels.
 * `<Spacecraft x={540} y={600} s={160} angle={120} burn={m.lerp([f, f + 10], [0, 1])} t={m.t} />`
 */
export const Spacecraft: React.FC<{ x: number; y: number; s: number; angle: number; burn?: number; t: number; color?: string; trail?: number }> = ({
  x, y, s, angle, burn = 0, t, color = "#d9dde3", trail = 5,
}) => {
  const b = clamp01(burn);
  const fl = 0.85 + 0.15 * Math.sin(t * 1.7) + 0.08 * Math.sin(t * 3.1);
  const L = s * trail * b * fl;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {b > 0 ? (
        <g>
          <path d={`M ${-s * 0.1} ${-s * 0.42} L ${-s * 0.1 - L} ${-s * 0.05} L ${-s * 0.1 - L} ${s * 0.05} L ${-s * 0.1} ${s * 0.42} Z`} fill="#ff7a1a" opacity={0.55 * b} />
          <path d={`M ${-s * 0.05} ${-s * 0.3} L ${-s * 0.05 - L * 0.7} 0 L ${-s * 0.05} ${s * 0.3} Z`} fill="#ffc23a" opacity={0.8 * b} />
          <path d={`M 0 ${-s * 0.16} L ${-L * 0.45} 0 L 0 ${s * 0.16} Z`} fill="#fff6c8" opacity={0.9 * b} />
          <circle cx={s * 0.5} cy={0} r={s * 0.55} fill="#ff9a2a" opacity={0.25 * b} />
        </g>
      ) : null}
      {/* the body: a cone, nose at +x, the heat shield as a thick rim on the nose */}
      <path d={`M ${-s * 0.5} ${-s * 0.34} L ${s * 0.32} ${-s * 0.2} Q ${s * 0.5} 0 ${s * 0.32} ${s * 0.2} L ${-s * 0.5} ${s * 0.34} Z`} fill={color} stroke={INK} strokeWidth={Math.max(3, s * 0.04)} strokeLinejoin="round" />
      <path d={`M ${-s * 0.5} ${s * 0.12} L ${s * 0.38} ${s * 0.1} Q ${s * 0.45} ${s * 0.05} ${s * 0.44} 0 L ${s * 0.32} ${s * 0.2} L ${-s * 0.5} ${s * 0.34} Z`} fill={shade(color, -0.25)} opacity={0.6} />
      <path d={`M ${s * 0.3} ${-s * 0.21} Q ${s * 0.52} 0 ${s * 0.3} ${s * 0.21}`} fill="none" stroke={b > 0.2 ? "#ffcf5a" : "#5a4a3a"} strokeWidth={s * 0.09} strokeLinecap="round" />
      {[-0.25, -0.05].map((u, i) => <circle key={i} cx={s * u} cy={-s * 0.05} r={s * 0.06} fill="#3d6fa8" stroke={INK} strokeWidth={Math.max(2, s * 0.025)} />)}
      {/* a solar panel stub */}
      <rect x={-s * 0.62} y={-s * 0.58} width={s * 0.2} height={s * 1.16} fill="#2d4f8a" stroke={INK} strokeWidth={Math.max(2, s * 0.03)} />
      <line x1={-s * 0.52} y1={-s * 0.58} x2={-s * 0.52} y2={s * 0.58} stroke="#8fb3e0" strokeWidth={Math.max(1.5, s * 0.015)} />
    </g>
  );
};

/**
 * The space station seen from above: a long truss with four pairs of solar wings, the pressurised modules in a
 * cross in the middle, small round windows. `heat` 0..1 reddens it and grows a re-entry glow and trail (pointing
 * back along `-x`); `t` glints the panels; `crew` draws two small waving figures at the window (0..1).
 * `w` is its width (the truss) in pixels.
 */
export const SpaceStation: React.FC<{ x: number; y: number; w: number; rot?: number; heat?: number; t: number; crew?: number }> = ({
  x, y, w, rot = 0, heat = 0, t, crew = 0,
}) => {
  const hh = clamp01(heat);
  const sw = Math.max(2.5, w * 0.006);
  const panel = (px: number, py: number, i: number) => {
    const g = 0.5 + 0.5 * Math.sin(t / 9 + i * 1.3);
    const fill = hh > 0 ? shade("#d0602a", -0.2 + 0.2 * g) : shade("#27508f", -0.1 + 0.25 * g);
    return (
      <g key={`${px},${py}`}>
        <rect x={px - w * 0.045} y={py} width={w * 0.09} height={w * 0.3} fill={fill} stroke={INK} strokeWidth={sw} />
        {[1, 2, 3, 4].map((k) => <line key={k} x1={px - w * 0.045} y1={py + (k * w * 0.3) / 5} x2={px + w * 0.045} y2={py + (k * w * 0.3) / 5} stroke="#9fc0ec" strokeWidth={sw * 0.5} opacity={0.6} />)}
      </g>
    );
  };
  const xs = [-0.42, -0.28, 0.28, 0.42];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {hh > 0 ? (
        <g opacity={hh}>
          <path d={`M ${-w * 0.3} ${-w * 0.2} L ${-w * (0.3 + 1.6 * hh)} 0 L ${-w * 0.3} ${w * 0.2} Z`} fill="#ff7a1a" opacity={0.6} />
          <path d={`M ${-w * 0.2} ${-w * 0.1} L ${-w * (0.2 + 1.1 * hh)} 0 L ${-w * 0.2} ${w * 0.1} Z`} fill="#ffd25a" opacity={0.85} />
          <ellipse cx={w * 0.1} cy={0} rx={w * 0.62} ry={w * 0.42} fill="#ff8a2a" opacity={0.22} />
        </g>
      ) : null}
      {xs.map((u, i) => panel(w * u, -w * 0.33, i))}
      {xs.map((u, i) => panel(w * u, w * 0.03, i + 4))}
      <rect x={-w * 0.5} y={-w * 0.025} width={w} height={w * 0.05} fill="#c9ccd2" stroke={INK} strokeWidth={sw} />
      {[-0.4, -0.2, 0, 0.2, 0.4].map((u) => <line key={u} x1={w * u} y1={-w * 0.025} x2={w * u + w * 0.05} y2={w * 0.025} stroke={INK} strokeWidth={sw * 0.6} />)}
      <rect x={-w * 0.05} y={-w * 0.16} width={w * 0.1} height={w * 0.32} rx={w * 0.03} fill={hh > 0 ? shade("#e9d8c8", -0.15 * hh) : "#e9e6df"} stroke={INK} strokeWidth={sw} />
      <rect x={-w * 0.16} y={-w * 0.04} width={w * 0.32} height={w * 0.08} rx={w * 0.03} fill="#f1eee8" stroke={INK} strokeWidth={sw} />
      {[-0.1, 0, 0.1].map((u) => <circle key={u} cx={w * u} cy={0} r={w * 0.014} fill="#3d6fa8" stroke={INK} strokeWidth={sw * 0.6} />)}
      {/* radiators */}
      <rect x={-w * 0.14} y={w * 0.04} width={w * 0.05} height={w * 0.12} fill="#f4f4f4" stroke={INK} strokeWidth={sw * 0.8} />
      <rect x={w * 0.09} y={-w * 0.16} width={w * 0.05} height={w * 0.12} fill="#f4f4f4" stroke={INK} strokeWidth={sw * 0.8} />
      {crew > 0 ? (
        <g opacity={clamp01(crew)}>
          {[-1, 1].map((d) => {
            const cx = d * w * 0.035, cy = -w * 0.11;
            const wave = Math.sin(t / 4 + d) * 25;
            return (
              <g key={d}>
                <circle cx={cx} cy={cy} r={w * 0.022} fill="#ffffff" stroke={INK} strokeWidth={sw * 0.7} />
                <circle cx={cx} cy={cy} r={w * 0.013} fill="#f0c9a0" />
                <line x1={cx + d * w * 0.015} y1={cy + w * 0.01} x2={cx + d * w * 0.015 + d * Math.cos(((-60 + wave) * Math.PI) / 180) * w * 0.035} y2={cy + w * 0.01 + Math.sin(((-60 + wave) * Math.PI) / 180) * w * 0.035} stroke="#ffffff" strokeWidth={sw * 1.6} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

/**
 * A spacecraft wreck lying on the sea floor, seen through the water: a dented capsule or a long station module
 * (`kind`), tinted by the water (`depth` 0..1), settling in as `k` goes 0 → 1 (drops from above and tilts to rest).
 */
export const Wreck: React.FC<{ x: number; y: number; s: number; k?: number; kind?: "capsule" | "module" | "panel"; rot?: number; depth?: number; t: number }> = ({
  x, y, s, k = 1, kind = "capsule", rot = 0, depth = 0.45, t,
}) => {
  const kk = clamp01(k);
  if (kk <= 0) return null;
  const dy = (1 - kk) * -s * 1.2;
  const r = rot + (1 - kk) * 30 + Math.sin(t / 30) * 1.5;
  const tint = (c: string) => shade(c, -0.35 * depth);
  const sw = Math.max(2.5, s * 0.035);
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${r})`} opacity={0.35 + 0.65 * kk}>
      <ellipse cx={0} cy={s * 0.32} rx={s * 0.6} ry={s * 0.1} fill="#0d2a3a" opacity={0.35} />
      {kind === "capsule" ? (
        <g>
          <path d={`M ${-s * 0.45} ${-s * 0.28} L ${s * 0.25} ${-s * 0.16} Q ${s * 0.42} 0 ${s * 0.25} ${s * 0.16} L ${-s * 0.45} ${s * 0.28} Z`} fill={tint("#b9bcc0")} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <path d={`M ${-s * 0.1} ${-s * 0.22} l ${s * 0.08} ${s * 0.12} l ${-s * 0.06} ${s * 0.1}`} fill="none" stroke={INK} strokeWidth={sw * 0.8} />
          <path d={`M ${s * 0.24} ${-s * 0.17} Q ${s * 0.42} 0 ${s * 0.24} ${s * 0.17}`} fill="none" stroke={tint("#3a2a1e")} strokeWidth={s * 0.08} strokeLinecap="round" />
        </g>
      ) : kind === "module" ? (
        <g>
          {[-0.75, -0.25, 0.25].map((u, i) => (
            <rect key={u} x={s * u} y={-s * 0.15} width={s * 0.48} height={s * 0.3} rx={s * 0.08} fill={tint(i === 1 ? "#d7d2c7" : "#c3c7cc")} stroke={INK} strokeWidth={sw} transform={`rotate(${(i - 1) * 6} ${s * (u + 0.24)} 0)`} />
          ))}
          <rect x={-s * 0.2} y={-s * 0.62} width={s * 0.16} height={s * 0.45} fill={tint("#2d4f8a")} stroke={INK} strokeWidth={sw} transform={`rotate(-18 ${-s * 0.12} ${-s * 0.2})`} />
        </g>
      ) : (
        <g>
          <rect x={-s * 0.5} y={-s * 0.14} width={s} height={s * 0.28} fill={tint("#2d4f8a")} stroke={INK} strokeWidth={sw} />
          {[-0.25, 0, 0.25].map((u) => <line key={u} x1={s * u} y1={-s * 0.14} x2={s * u} y2={s * 0.14} stroke={tint("#8fb3e0")} strokeWidth={sw * 0.6} />)}
        </g>
      )}
    </g>
  );
};

/** Bubbles rising from (`x`, `y`) on the story clock `t`, `n` of them, while `k` > 0. */
export const Bubbles: React.FC<{ x: number; y: number; t: number; k?: number; n?: number; h?: number; seed?: number }> = ({ x, y, t, k = 1, n = 6, h = 160, seed = 1 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={clamp01(k)}>
      {Array.from({ length: n }, (_, i) => {
        const ph = ((t * 1.3 + i * (h / n) * 1.7 + seed * 37) % h) / h;
        return <circle key={i} cx={x + Math.sin(ph * 9 + i + seed) * 12 + ((i * 17 + seed * 7) % 30) - 15} cy={y - ph * h} r={5 + (i % 3) * 3} fill="none" stroke="#e8f6ff" strokeWidth={3} opacity={0.9 * (1 - ph)} />;
      })}
    </g>
  );
};

/** A splash on the sea at (`x`, `y`) as `p` goes 0 → 1: a crown of spray up and out, foam rings spreading. */
export const Splash: React.FC<{ x: number; y: number; s: number; p: number }> = ({ x, y, s, p }) => {
  if (p <= 0 || p >= 1) return null;
  const up = Math.sin(Math.PI * Math.min(1, p * 1.6));
  return (
    <g>
      {[0, 0.25, 0.5].map((d, i) => {
        const q = clamp01((p - d) / (1 - d));
        return q > 0 && q < 1 ? <ellipse key={i} cx={x} cy={y} rx={s * (0.3 + 1.4 * q)} ry={s * (0.12 + 0.55 * q)} fill="none" stroke="#f4fbff" strokeWidth={s * 0.06 * (1 - q) + 2} opacity={0.9 * (1 - q)} /> : null;
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const a = ((-160 + i * 17.5) * Math.PI) / 180;
        const L = s * (0.6 + 0.5 * ((i * 7) % 3) / 2) * up;
        return <path key={i} d={`M ${x} ${y} Q ${x + Math.cos(a) * L * 0.5} ${y + Math.sin(a) * L * 1.1} ${x + Math.cos(a) * L} ${y + Math.sin(a) * L * 0.8}`} fill="none" stroke="#e8f6ff" strokeWidth={s * 0.07} strokeLinecap="round" opacity={0.9 * (1 - p)} />;
      })}
      <ellipse cx={x} cy={y} rx={s * 0.5 * up} ry={s * 0.18 * up} fill="#ffffff" opacity={0.7 * (1 - p)} />
    </g>
  );
};

/** A small submarine surfacing (seen from the side): `k` 0 → 1 raises it out of the water; `hatch` 0..1 opens it. */
export const Submarine: React.FC<{ x: number; y: number; s: number; k?: number; hatch?: number; t: number; color?: string }> = ({ x, y, s, k = 1, hatch = 0, t, color = "#3c4a5c" }) => {
  const kk = clamp01(k);
  if (kk <= 0) return null;
  const dy = (1 - kk) * s * 0.5 + Math.sin(t / 14) * s * 0.02;
  const sw = Math.max(3, s * 0.03);
  return (
    <g transform={`translate(${x} ${y + dy})`}>
      <path d={`M ${-s * 0.6} 0 Q ${-s * 0.6} ${-s * 0.22} ${-s * 0.3} ${-s * 0.22} L ${s * 0.4} ${-s * 0.22} Q ${s * 0.65} ${-s * 0.18} ${s * 0.68} 0 Z`} fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M ${-s * 0.62} 0 l ${-s * 0.12} ${-s * 0.14} l 0 ${s * 0.14} Z`} fill={shade(color, -0.2)} stroke={INK} strokeWidth={sw} />
      <rect x={-s * 0.08} y={-s * 0.42} width={s * 0.22} height={s * 0.22} rx={s * 0.04} fill={shade(color, 0.08)} stroke={INK} strokeWidth={sw} />
      {[-0.35, -0.15, 0.25, 0.45].map((u) => <circle key={u} cx={s * u} cy={-s * 0.11} r={s * 0.04} fill="#e8c766" stroke={INK} strokeWidth={sw * 0.6} />)}
      <rect x={-s * 0.06} y={-s * 0.44 - s * 0.08 * clamp01(hatch)} width={s * 0.18} height={s * 0.04} fill={shade(color, 0.2)} stroke={INK} strokeWidth={sw * 0.7} transform={`rotate(${-70 * clamp01(hatch)} ${-s * 0.06} ${-s * 0.42})`} />
      <rect x={-s * 0.75} y={-s * 0.02} width={s * 1.55} height={s * 0.3} fill="#0e3550" opacity={0.55} />
    </g>
  );
};

/**
 * The Moon seen full face (2026-12-16, for v-20261216-61): a grey disc of radius `r` at (`x`, `y`) with dark maria,
 * seeded craters (rim light on the upper left, shadow lower right), a soft limb darkening and a cool glow round it.
 * `t` turns the face very slowly (the craters drift a little) and breathes the glow; `glow` 0..1 brightens the halo
 * (a flash on a word); `k` 0..1 fades it in. Pure function of its props.
 * `<Moon x={700} y={900} r={420} t={m.t} glow={m.pulse(f, 12)} />`
 */
export const Moon: React.FC<{ x: number; y: number; r: number; t?: number; k?: number; glow?: number; seed?: string }> = ({
  x, y, r, t = 0, k = 1, glow = 0, seed = "moon",
}) => {
  if (k <= 0 || r <= 0) return null;
  const id = `moon${seed.replace(/[^a-zA-Z0-9]/g, "")}`;
  const R = rngLocal(seed);
  const maria = Array.from({ length: 7 }, () => ({ a: R() * Math.PI * 2, d: 0.15 + R() * 0.55, s: 0.16 + R() * 0.2, e: 0.7 + R() * 0.5 }));
  const craters = Array.from({ length: 26 }, () => ({ a: R() * Math.PI * 2, d: Math.sqrt(R()) * 0.86, s: 0.025 + R() * R() * 0.09 }));
  const spin = t * 0.0009;
  const halo = 0.35 + 0.08 * Math.sin(t / 40) + 0.5 * clamp01(glow);
  return (
    <g opacity={clamp01(k)}>
      <defs>
        <radialGradient id={`${id}g`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.82" stopColor="#dfe8ff" stopOpacity={halo} />
          <stop offset="1" stopColor="#dfe8ff" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}f`} cx="0.38" cy="0.34" r="0.75">
          <stop offset="0" stopColor="#f1efe8" />
          <stop offset="0.7" stopColor="#c9c6bd" />
          <stop offset="1" stopColor="#8f8c86" />
        </radialGradient>
        <clipPath id={`${id}c`}><circle cx={x} cy={y} r={r} /></clipPath>
      </defs>
      <circle cx={x} cy={y} r={r * 1.22} fill={`url(#${id}g)`} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}f)`} stroke={INK} strokeWidth={Math.max(3, r * 0.012)} />
      <g clipPath={`url(#${id}c)`}>
        {maria.map((q, i) => {
          const a = q.a + spin, cx = x + Math.cos(a) * q.d * r, cy = y + Math.sin(a) * q.d * r * 0.9;
          return <ellipse key={`m${i}`} cx={cx} cy={cy} rx={q.s * r} ry={q.s * r * q.e} fill="#8d8a84" opacity={0.42} />;
        })}
        {craters.map((c, i) => {
          const a = c.a + spin, cx = x + Math.cos(a) * c.d * r, cy = y + Math.sin(a) * c.d * r, s = c.s * r;
          return (
            <g key={`c${i}`}>
              <circle cx={cx} cy={cy} r={s} fill={shade("#bdb9b0", -0.12)} />
              <path d={`M ${cx - s} ${cy} A ${s} ${s} 0 0 1 ${cx + s} ${cy}`} fill="none" stroke="#6f6c66" strokeWidth={Math.max(1.5, s * 0.22)} opacity={0.7} />
              <path d={`M ${cx + s} ${cy} A ${s} ${s} 0 0 1 ${cx - s} ${cy}`} fill="none" stroke="#f6f4ee" strokeWidth={Math.max(1.5, s * 0.18)} opacity={0.8} />
            </g>
          );
        })}
        <circle cx={x} cy={y} r={r} fill="none" stroke="#3a3f55" strokeWidth={r * 0.16} opacity={0.22} />
      </g>
    </g>
  );
};

/** Twinkling stars scattered over `w` x `h` from (`x`, `y`), seeded; `t` twinkles them, `k` fades them in. */
export const Starfield: React.FC<{ x?: number; y?: number; w: number; h: number; t: number; n?: number; k?: number; seed?: string }> = ({
  x = 0, y = 0, w, h, t, n = 90, k = 1, seed = "stars",
}) => {
  if (k <= 0) return null;
  const R = rngLocal(seed);
  return (
    <g data-probe="skip" opacity={clamp01(k)}>
      {Array.from({ length: n }, (_, i) => {
        const sx = x + R() * w, sy = y + R() * h, s = 1.2 + R() * R() * 3.6, ph = R() * 60;
        const o = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin((t + ph) / (9 + (i % 7))));
        return <circle key={i} cx={sx} cy={sy} r={s} fill="#ffffff" opacity={o} />;
      })}
    </g>
  );
};

const rngLocal = (seed: string) => {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
