/**
 * A copper water pipe that shows what happens to it by itself, with no arrows or tags (owner, 2026-12-29): frost
 * feathers creep along the copper (`rime`), needles of ice shoot through the water and whiten into a plug (`ice`,
 * `seal`), specks in the trapped water crowd and shiver (`press`), the copper bows and its shine stretches thin
 * (`bulge`), a hairline opens and tears into lips (`split`). `CopperRun` is the pipe side on, solid (`cut` 0) or
 * sectioned (`cut` 1); `PipeBore` looks straight down it. Sizes follow `r`, so the same pipe serves a room-wide shot
 * (r 26) and a close one (r 120).
 */
import React, { useId } from "react";
import { INK, rng, shade } from "../kit";

export const COPPER = "#d9864a";
export const COPPER_DARK = "#a85f30";
export const ICE = "#eef9ff";
export const WATER = "#3fa9f5";
export const WATER_DEEP = "#1f6fd0";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type RunProps = {
  x0: number; x1: number; y: number; r: number; t: number;
  /** 0 a solid pipe, 1 cut open lengthwise (what is inside shows) */
  cut?: number;
  /** x the ice reaches from the x0 end (no ice: leave out) */
  ice?: number;
  /** 0..1 how far the ice has closed in from the wall toward the middle (1 = a solid plug) */
  seal?: number;
  /** x the frost on the outside of the copper reaches from the x0 end */
  rime?: number;
  /** 0..1 the trapped water's squeeze: specks crowd, shiver and darken */
  press?: number;
  /** 0..1 water drifting along (dashes of light), for a pipe in use */
  flow?: number;
  bulgeAt?: number; bulge?: number;
  /** 0..1: a hairline (to 0.3), then torn lips standing open */
  split?: number;
  /** 0..1 needles of ice shooting ahead of the ice front, before it whitens */
  needles?: number;
  couplings?: number[];
  color?: string;
};

/** The y of the pipe's top (s = -1) or bottom (s = 1) outline at x, with its bulge. */
export function runEdge(p: Pick<RunProps, "y" | "r" | "bulgeAt" | "bulge">, x: number, s: 1 | -1, rad?: number): number {
  const r = rad ?? p.r, b = clamp01(p.bulge ?? 0);
  if (p.bulgeAt === undefined || b <= 0) return p.y + s * r;
  const bw = p.r * (1.5 + 1.1 * b), u = (x - p.bulgeAt) / bw;
  return p.y + s * (r + (Math.abs(u) < 1 ? p.r * 0.95 * b * Math.pow(Math.cos((u * Math.PI) / 2), 2) : 0));
}

export const CopperRun: React.FC<RunProps> = (p) => {
  const { x0, x1, y, r, t, cut = 0, ice, seal = 1, rime, press = 0, flow = 0, bulgeAt, bulge = 0, split = 0, needles = 0, couplings = [], color = COPPER } = p;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const wall = r * 0.24, ri = r - wall, sw = Math.max(3, r * 0.085);
  const N = 36;
  const xs = Array.from({ length: N + 1 }, (_, i) => x0 + ((x1 - x0) * i) / N);
  const line = (s: 1 | -1, rad: number, rev = false) => (rev ? [...xs].reverse() : xs).map((x) => `${x.toFixed(1)},${runEdge(p, x, s, rad).toFixed(1)}`).join(" L");
  const outer = `M${line(-1, r)} L${line(1, r, true)} Z`;
  const inner = `M${line(-1, ri)} L${line(1, ri, true)} Z`;
  const iceX = ice === undefined ? x0 : Math.max(x0, Math.min(x1, ice));
  const R = rng(`run${Math.round(x0)}${Math.round(r)}`);
  const crystals = Array.from({ length: 46 }, () => ({ u: R(), v: R() * 2 - 1, a: R() * 6.28, l: 0.18 + R() * 0.3 }));
  const feathers = Array.from({ length: 70 }, () => ({ u: R(), s: R() > 0.5 ? 1 : -1, l: 0.12 + R() * 0.36, a: (R() - 0.5) * 1.1, in: R() }));
  const dots = Array.from({ length: 54 }, () => ({ u: R(), v: R() * 2 - 1, ph: R() * 6.28, s: 0.5 + R() }));
  const b = clamp01(bulge), q = clamp01(press);
  const rimeX = rime === undefined ? x0 : Math.max(x0, Math.min(x1, rime));
  const wcol = q > 0 ? shade(WATER, -0.28 * q) : WATER;
  const open = ri * (1 - clamp01(seal));
  // the tear: along the top of the bulge
  const sx = bulgeAt ?? (x0 + x1) / 2, sTop = runEdge(p, sx, -1), sl = r * (0.5 + 1.5 * clamp01(split / 0.5)), gap = r * 0.42 * clamp01((split - 0.3) / 0.7);
  return (
    <g>
      <defs>
        <clipPath id={`ci${id}`}><path d={inner} /></clipPath>
        <clipPath id={`co${id}`}><path d={outer} /></clipPath>
        <linearGradient id={`cg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(color, 0.28)} /><stop offset="0.22" stopColor={shade(color, 0.5)} /><stop offset="0.45" stopColor={color} /><stop offset="1" stopColor={shade(color, -0.42)} />
        </linearGradient>
        <linearGradient id={`ig${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor={ICE} /></linearGradient>
      </defs>
      <path d={outer} fill={`url(#cg${id})`} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {/* the shine: a long highlight that bends over the bulge and thins as the copper stretches */}
      <path d={`M${line(-1, r * 0.62)}`} fill="none" stroke="#ffe3c4" strokeWidth={r * (0.16 - 0.09 * b)} strokeLinecap="round" opacity={0.75 * (1 - cut * 0.8)} strokeDasharray={b > 0.5 ? `${r * 3} ${r * 0.25 * b}` : undefined} />
      {couplings.map((cx) => (
        <g key={cx}>
          <rect x={cx - r * 0.5} y={y - r * 1.16} width={r} height={r * 2.32} rx={r * 0.14} fill={`url(#cg${id})`} stroke={INK} strokeWidth={sw} />
          <rect x={cx - r * 0.34} y={y - r * 1.16} width={r * 0.12} height={r * 2.32} fill="#ffe3c4" opacity={0.45} />
        </g>
      ))}
      {cut > 0.01 ? (
        <g opacity={clamp01(cut)}>
          <path d={inner} fill={wcol} stroke={INK} strokeWidth={sw * 0.6} />
          <g clipPath={`url(#ci${id})`}>
            {/* deeper toward the bottom, a soft sheen on top */}
            <rect x={x0} y={y + ri * 0.2} width={x1 - x0} height={r * 3} fill={WATER_DEEP} opacity={0.35 + 0.25 * q} />
            <rect x={x0} y={y - r * 3} width={x1 - x0} height={r * 3 - ri * 0.55} fill="#c9ecff" opacity={0.3} />
            {flow > 0 ? Array.from({ length: 9 }, (_, i) => {
              const span = x1 - iceX, x = iceX + ((i * span) / 9 + t * r * 0.05) % Math.max(1, span);
              return <rect key={i} x={x} y={y + (i % 3 - 1) * ri * 0.45 - r * 0.04} width={r * 0.6} height={r * 0.08} rx={r * 0.04} fill="#e6f6ff" opacity={0.7 * clamp01(flow)} />;
            }) : null}
            {/* specks in the trapped water: adrift, then crowded and shivering */}
            {dots.map((d, i) => {
              const span = x1 - iceX - r * 0.4;
              if (span <= 0) return null;
              const drift = (1 - q) * Math.sin(t / 26 + d.ph) * r * 0.5, sh = q * r * 0.07 * Math.sin(t * 1.9 + d.ph * 7);
              const x = iceX + r * 0.2 + span * d.u + drift + sh;
              const yy = y + d.v * (runEdge(p, x, 1, ri) - y) * 0.82 + sh + (1 - q) * Math.cos(t / 31 + d.ph) * r * 0.08;
              return <circle key={i} cx={x} cy={yy} r={r * 0.045 * d.s * (1 + 0.4 * q)} fill={q > 0.5 ? "#ffffff" : "#d9f1ff"} opacity={0.45 + 0.5 * q} />;
            })}
            {q > 0.25 ? [0.2, 0.5, 0.8].map((u, i) => {
              const x = iceX + (x1 - iceX) * u + r * 0.1 * Math.sin(t / 2.2 + i);
              return <path key={i} d={`M${x},${y - ri * 1.6} q${r * 0.14},${ri * 1.6} 0,${ri * 3.2}`} fill="none" stroke="#bfe6ff" strokeWidth={r * 0.05} opacity={0.5 * q} />;
            }) : null}
            {/* the ice: grown in from the copper wall, a channel left open until it seals */}
            {ice !== undefined && iceX > x0 ? (
              <g>
                <rect x={x0} y={y - r * 3} width={iceX - x0} height={r * 3 - open} fill={`url(#ig${id})`} />
                <rect x={x0} y={y + open} width={iceX - x0} height={r * 3} fill={`url(#ig${id})`} />
                <path d={`M${iceX},${y - r * 3} q${r * 0.3},${r * 3} 0,${r * 6}`} fill="none" stroke="#ffffff" strokeWidth={r * 0.14} />
                {crystals.map((c, i) => {
                  const x = x0 + (iceX - x0) * c.u, yy = y + c.v * ri * 0.85, l = r * c.l;
                  if (Math.abs(yy - y) < open) return null;
                  return <path key={i} d={`M${x - Math.cos(c.a) * l},${yy - Math.sin(c.a) * l} L${x + Math.cos(c.a) * l},${yy + Math.sin(c.a) * l} M${x - Math.sin(c.a) * l * 0.5},${yy + Math.cos(c.a) * l * 0.5} L${x + Math.sin(c.a) * l * 0.5},${yy - Math.cos(c.a) * l * 0.5}`} stroke="#9fd0ee" strokeWidth={Math.max(1.5, r * 0.035)} strokeLinecap="round" opacity={0.8} />;
                })}
              </g>
            ) : null}
            {needles > 0 ? Array.from({ length: 12 }, (_, i) => {
              const yy = y + ((i % 6) / 5 * 2 - 1) * ri * 0.8, len = r * (1.2 + (i * 37 % 11) * 0.22) * clamp01(needles * 1.4 - (i % 4) * 0.12);
              return len > 0 ? <path key={i} d={`M${iceX},${yy} l${len},${(i % 2 ? -1 : 1) * r * 0.12} M${iceX + len * 0.5},${yy} l${len * 0.25},${r * 0.18} M${iceX + len * 0.65},${yy} l${len * 0.2},${-r * 0.16}`} stroke="#ffffff" strokeWidth={Math.max(2, r * 0.05)} strokeLinecap="round" opacity={0.9} /> : null;
            }) : null}
          </g>
          {/* the cut edge of the copper wall, top and bottom */}
          <path d={`M${line(-1, ri)}`} fill="none" stroke={shade(color, -0.3)} strokeWidth={sw * 0.5} />
        </g>
      ) : null}
      {/* frost on the outside: feathers standing off the copper, thickest at the cold end */}
      {rime !== undefined && rimeX > x0 ? (
        <g>
          <g clipPath={`url(#co${id})`}><rect x={x0} y={y - r * 3} width={rimeX - x0} height={r * 6} fill="#ffffff" opacity={0.42 * (1 - cut * 0.7)} /></g>
          {feathers.map((f, i) => {
            const x = x0 + (x1 - x0) * f.u;
            if (x > rimeX) return null;
            const grow = clamp01((rimeX - x) / (r * 2.2)), base = runEdge(p, x, f.s as 1 | -1), l = r * f.l * grow;
            const tx = x + Math.sin(f.a) * l, ty = base + f.s * Math.cos(f.a) * l;
            return <path key={i} d={`M${x},${base} L${tx},${ty} M${(x + tx) / 2},${(base + ty) / 2} l${l * 0.35},${f.s * l * 0.2} M${(x + tx) / 2},${(base + ty) / 2} l${-l * 0.35},${f.s * l * 0.2}`} stroke="#ffffff" strokeWidth={Math.max(2, r * 0.055)} strokeLinecap="round" opacity={0.92} />;
          })}
        </g>
      ) : null}
      {/* the tear: a hairline first, then lips of copper bent outward and the dark of the bore between them */}
      {split > 0.01 ? (
        <g>
          {gap > 0 ? (
            <g>
              <path d={`M${sx - sl},${sTop + r * 0.1} Q${sx},${sTop - gap * 1.5} ${sx + sl},${sTop + r * 0.1} Q${sx},${sTop + gap * 1.9} ${sx - sl},${sTop + r * 0.1} Z`} fill="#0d2a55" stroke={INK} strokeWidth={sw * 0.7} strokeLinejoin="round" />
              <path d={`M${sx - sl * 0.85},${sTop + r * 0.1} Q${sx},${sTop + gap * 1.2} ${sx + sl * 0.85},${sTop + r * 0.1}`} fill="none" stroke={WATER} strokeWidth={r * 0.16} opacity={0.9} />
              {/* torn lips, curled up and back */}
              <path d={`M${sx - sl},${sTop + r * 0.1} Q${sx - sl * 0.3},${sTop - gap * 2.6} ${sx + sl * 0.15},${sTop - gap * 1.4} Q${sx - sl * 0.3},${sTop - gap * 0.9} ${sx - sl},${sTop + r * 0.1} Z`} fill={shade(color, 0.3)} stroke={INK} strokeWidth={sw * 0.7} strokeLinejoin="round" />
              <path d={`M${sx + sl},${sTop + r * 0.1} Q${sx + sl * 0.45},${sTop - gap * 2.1} ${sx + sl * 0.05},${sTop - gap * 1.2} Q${sx + sl * 0.5},${sTop - gap * 0.7} ${sx + sl},${sTop + r * 0.1} Z`} fill={shade(color, 0.12)} stroke={INK} strokeWidth={sw * 0.7} strokeLinejoin="round" />
            </g>
          ) : null}
          <path d={`M${sx - sl},${sTop + r * 0.1} l${sl * 0.4},${-r * 0.07} l${sl * 0.35},${r * 0.1} l${sl * 0.45},${-r * 0.1} l${sl * 0.4},${r * 0.08} l${sl * 0.4},${-r * 0.03}`} fill="none" stroke={gap > 0 ? "none" : INK} strokeWidth={Math.max(2.5, r * 0.07)} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

/**
 * The pipe seen straight down its bore, radius `r` at (`x`, `y`): the copper ring, water in the middle, ice growing in
 * from the wall in rings as `k` goes 0 → 1 (the round channel shrinks to a coin and closes), `star` 0..1 frost cracks
 * across the sealed face, `rim` 0..1 frost on the copper's cut face.
 */
export const PipeBore: React.FC<{ x: number; y: number; r: number; t: number; k: number; star?: number; rim?: number; color?: string }> = ({ x, y, r, t, k, star = 0, rim = 0, color = COPPER }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ri = r * 0.8, q = clamp01(k), hole = ri * (1 - q), sw = Math.max(4, r * 0.03);
  const R = rng(`bore${Math.round(r)}`);
  const facets = Array.from({ length: 64 }, () => ({ a: R() * 6.28, d: R(), l: 0.05 + R() * 0.12 }));
  const wob = (a: number) => 1 + 0.07 * Math.sin(a * 5 + t / 17) + 0.04 * Math.sin(a * 9 - t / 11);
  const ring = (rad: number) => Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return `${x + Math.cos(a) * rad * wob(a)},${y + Math.sin(a) * rad * wob(a)}`; }).join(" L");
  return (
    <g>
      <defs>
        <radialGradient id={`bw${id}`}><stop offset="0" stopColor={WATER_DEEP} /><stop offset="1" stopColor={WATER} /></radialGradient>
        <radialGradient id={`bi${id}`}><stop offset="0" stopColor="#ffffff" /><stop offset="0.7" stopColor={ICE} /><stop offset="1" stopColor="#bfe3f7" /></radialGradient>
        <radialGradient id={`bc${id}`}><stop offset="0.78" stopColor={shade(color, -0.3)} /><stop offset="0.9" stopColor={shade(color, 0.35)} /><stop offset="1" stopColor={shade(color, -0.15)} /></radialGradient>
        <clipPath id={`bk${id}`}><circle cx={x} cy={y} r={ri} /></clipPath>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#bc${id})`} stroke={INK} strokeWidth={sw * 1.6} />
      <circle cx={x} cy={y} r={ri} fill={`url(#bi${id})`} stroke={INK} strokeWidth={sw} />
      <g clipPath={`url(#bk${id})`}>
        {/* growth rings in the ice, like a tree's */}
        {[0.9, 0.72, 0.52, 0.34, 0.18].map((u) => (1 - q) < u ? <path key={u} d={`M${ring(ri * u)} Z`} fill="none" stroke="#a9d6ef" strokeWidth={sw * 0.7} opacity={0.7} /> : null)}
        {facets.map((f, i) => {
          const d = ri * (0.2 + 0.78 * f.d);
          if (d < hole + ri * 0.04) return null;
          const cx = x + Math.cos(f.a) * d, cy = y + Math.sin(f.a) * d, l = ri * f.l;
          return <path key={i} d={`M${cx - Math.cos(f.a) * l},${cy - Math.sin(f.a) * l} L${cx + Math.cos(f.a) * l},${cy + Math.sin(f.a) * l}`} stroke="#8fc4e3" strokeWidth={sw * 0.6} strokeLinecap="round" opacity={0.75} />;
        })}
        {hole > 1 ? (
          <g>
            <path d={`M${ring(hole)} Z`} fill={`url(#bw${id})`} stroke="#ffffff" strokeWidth={sw * 1.4} />
            <ellipse cx={x - hole * 0.3} cy={y - hole * 0.35} rx={hole * 0.3} ry={hole * 0.16} fill="#d9f1ff" opacity={0.6} transform={`rotate(-30 ${x - hole * 0.3} ${y - hole * 0.35})`} />
          </g>
        ) : null}
        {star > 0 ? [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = i * 0.9 + 0.3, l = ri * (0.5 + 0.4 * ((i * 7) % 5) / 5) * clamp01(star);
          return <path key={i} d={`M${x},${y} L${x + Math.cos(a) * l * 0.5},${y + Math.sin(a) * l * 0.5} L${x + Math.cos(a + 0.18) * l},${y + Math.sin(a + 0.18) * l}`} fill="none" stroke="#7fb9dc" strokeWidth={sw * 0.9} strokeLinecap="round" strokeLinejoin="round" />;
        }) : null}
      </g>
      {rim > 0 ? Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2 + 0.07 * (i % 3), l = r * (0.05 + 0.08 * ((i * 13) % 7) / 7) * clamp01(rim);
        return <line key={i} x1={x + Math.cos(a) * r * 0.99} y1={y + Math.sin(a) * r * 0.99} x2={x + Math.cos(a) * (r + l)} y2={y + Math.sin(a) * (r + l)} stroke="#ffffff" strokeWidth={sw} strokeLinecap="round" opacity={0.9} />;
      }) : null}
    </g>
  );
};
