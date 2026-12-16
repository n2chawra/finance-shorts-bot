// Shared pieces of v-20261216-11 (countries that look like animals): real Natural Earth outlines (only moved, turned
// and scaled, via the kit's Cutout) dressed with an animal's parts drawn on top: eyes, a jaw, legs, a claw's eye
// stalks, a snake's tongue, a seahorse's fin, a hen's comb, beak and tail. The parts are placed on the outline's own
// extreme points (computed from the shape), so they sit on the real coast.
import React from "react";
import { INK } from "../../flat/kit";
import { shapeOf } from "../../flat/shapes";
import { Alive } from "../../flat/life";
import { WorldMap } from "../../flat/map";

export type P = [number, number];

/** The outline's points in the cut-out's own frame (centred on 0, 0, unrotated), for a size. */
export function outlinePts(name: string, size: number): P[] {
  const s = shapeOf(name, size);
  if (!s) return [];
  const nums = (s.d.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g) ?? []).map(Number);
  const out: P[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) out.push([nums[i]!, nums[i + 1]!]);
  return out;
}

/** The point of the outline farthest along a direction (degrees, 0 = east, 90 = south on screen). */
export function ext(pts: P[], deg: number): P {
  const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
  let best: P = [0, 0], bv = -Infinity;
  for (const p of pts) { const v = p[0] * dx + p[1] * dy; if (v > bv) { bv = v; best = p; } }
  return best;
}

/** Move a point toward the centre (0, 0) by a share. */
export const inward = (p: P, k: number): P => [p[0] * (1 - k), p[1] * (1 - k)];

/** The day map every beat stands on. */
export const DayMap: React.FC<{ center: [number, number]; scale: number; colors?: Parameters<typeof WorldMap>[0]["colors"]; hide?: string[]; children?: React.ReactNode }> = ({ center, scale, colors, hide, children }) => (
  <WorldMap w={1080} h={1920} kind="flat" center={center} scale={scale} political={0.55} land="#efe3c4" sea="#7fc3df" border="#5b5140" colors={colors} hide={hide}>
    {children}
  </WorldMap>
);

/** An animal's parts layer: drawn in the cut-out's own frame at (x, y), turned `rot`. */
export const Parts: React.FC<{ x: number; y: number; rot?: number; o?: number; children: React.ReactNode }> = ({ x, y, rot = 0, o = 1, children }) =>
  o <= 0 ? null : <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={Math.min(1, o)}>{children}</g>;

/** A cartoon eye; `blink` 0..1 closes it, `look` shifts the pupil. */
export const Eye: React.FC<{ x: number; y: number; r: number; blink?: number; look?: P; k?: number }> = ({ x, y, r, blink = 0, look = [0, 0], k = 1 }) => {
  if (k <= 0) return null;
  const rr = r * Math.min(1, k);
  const open = Math.max(0.08, 1 - blink);
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rr * 1.08} ry={rr * 1.08 * open} fill="#ffffff" stroke={INK} strokeWidth={Math.max(4, rr * 0.16)} />
      {open > 0.3 ? <circle cx={x + look[0] * rr * 0.35} cy={y + look[1] * rr * 0.35} r={rr * 0.5} fill={INK} /> : null}
      {open > 0.3 ? <circle cx={x + look[0] * rr * 0.35 - rr * 0.16} cy={y + look[1] * rr * 0.35 - rr * 0.18} r={rr * 0.16} fill="#ffffff" /> : null}
    </g>
  );
};

/** A stubby leg hanging from (x, y), swinging `swing` degrees, with three toes. */
export const Leg: React.FC<{ x: number; y: number; len: number; swing: number; color: string; k?: number }> = ({ x, y, len, swing, color, k = 1 }) => {
  if (k <= 0) return null;
  const L = len * Math.min(1, k), w = len * 0.42;
  return (
    <g transform={`translate(${x} ${y}) rotate(${swing})`}>
      <rect x={-w / 2} y={-w * 0.3} width={w} height={L} rx={w / 2} fill={color} stroke={INK} strokeWidth={6} />
      {[-1, 0, 1].map((i) => <ellipse key={i} cx={i * w * 0.32} cy={L - w * 0.05} rx={w * 0.2} ry={w * 0.16} fill={color} stroke={INK} strokeWidth={5} />)}
    </g>
  );
};

/** A name tag on a post-less card, popping on `k`, hopping on `hit`. */
export const Tag: React.FC<{ x: number; y: number; text: string; k: number; hit?: number; out?: number; fs?: number; fill?: string }> = ({ x, y, text, k, hit, out, fs = 56, fill = "#fff6e0" }) => {
  if (k <= 0) return null;
  const w = text.length * fs * 0.66 + fs;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.4} seed={`tag${text}`}>
      <rect x={x - w / 2 + 7} y={y - fs * 0.78 + 8} width={w} height={fs * 1.56} rx={fs * 0.33} fill={INK} opacity={0.35} />
      <rect x={x - w / 2} y={y - fs * 0.78} width={w} height={fs * 1.56} rx={fs * 0.33} fill={fill} stroke={INK} strokeWidth={6} />
      <text x={x} y={y + 2} fontFamily="Poppins" fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central" fill={INK}>{text}</text>
    </Alive>
  );
};

/** The mystery hen: a dark country silhouette (Slovenia, unnamed) with a red comb and a gold question mark. */
export const MysteryHen: React.FC<{ x: number; y: number; size: number; k: number; hit?: number; out?: number; t: number }> = ({ x, y, size, k, hit, out, t }) => {
  const s = shapeOf("Slovenia", size);
  if (!s || k <= 0) return null;
  const pts = outlinePts("Slovenia", size);
  const head = ext(pts, -40);
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.8} seed="mysteryhen" shadow={size * 0.7}>
      <g transform={`translate(${x} ${y})`}>
        <path d={s.d} fill={INK} opacity={0.25} transform="translate(10 14)" />
        <path d={s.d} fill="#2c2f45" stroke="#fffdf6" strokeWidth={8} strokeLinejoin="round" />
        <Comb x={head[0] - size * 0.04} y={head[1] + size * 0.02} s={size * 0.2} k={1} />
        <text x={0} y={size * 0.06} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.46} textAnchor="middle" dominantBaseline="central"
          fill="#ffd84a" stroke={INK} strokeWidth={8} paintOrder="stroke" transform={`rotate(${Math.sin(t / 9) * 6})`}>?</text>
      </g>
    </Alive>
  );
};

/** A hen's red comb of three bumps standing at (x, y). */
export const Comb: React.FC<{ x: number; y: number; s: number; k: number; wob?: number }> = ({ x, y, s, k, wob = 0 }) => {
  if (k <= 0) return null;
  const q = s * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${wob}) scale(${q / 100})`}>
      <path d="M -48 10 C -60 -30 -30 -50 -22 -20 C -20 -62 14 -66 10 -22 C 22 -56 58 -42 44 6 Z" fill="#e0302a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
};

export const CROC_GREEN = "#5f9e48";
/** Where Cuba's crocodile lies in the hook (and again at the end of the loop): frame pixels and size. */
export const CROC = { x: 520, y: 860, size: 900 };
export const CARIB: { center: [number, number]; scale: number } = { center: [-77.5, 19.5], scale: 3300 };

/** The crocodile's parts on Cuba's outline: legs under the belly (drawn behind), eye, open jaw and teeth at the
 * eastern snout. `jaw` 0..1 opens it, `paddle` swings the legs, `blink` closes the eye. */
export function crocParts(size: number) {
  const pts = outlinePts("Cuba", size);
  const snout = ext(pts, 0);
  const headPts = pts.filter((p) => p[0] > snout[0] - size * 0.2);
  const top = headPts.reduce((a, p) => (p[1] < a[1] ? p : a), headPts[0] ?? [0, 0]);
  const eye: P = [top[0] - size * 0.01, top[1] + size * 0.035];
  const belly = (fx: number): P => {
    const x = fx * size;
    const near = pts.filter((p) => Math.abs(p[0] - x) < size * 0.03);
    const y = near.length ? Math.max(...near.map((p) => p[1])) : 0;
    return [x, y - size * 0.02];
  };
  return { snout, eye, legs: [belly(-0.3), belly(-0.12), belly(0.12), belly(0.3)] };
}

export const CrocBack: React.FC<{ size: number; paddle: number; k?: number }> = ({ size, paddle, k = 1 }) => {
  const c = crocParts(size);
  return <g>{c.legs.map((l, i) => <Leg key={i} x={l[0]} y={l[1]} len={size * 0.085} swing={Math.sin(paddle + i * 1.7) * 22} color={CROC_GREEN} k={k} />)}</g>;
};

export const CrocFront: React.FC<{ size: number; jaw: number; blink?: number; k?: number; look?: P }> = ({ size, jaw, blink = 0, k = 1, look = [1, 0] }) => {
  if (k <= 0) return null;
  const c = crocParts(size);
  const [sx, sy] = c.snout;
  const L = size * 0.13, open = 6 + 26 * Math.max(0, Math.min(1, jaw));
  const a = (open * Math.PI) / 180;
  // the open mouth: a dark wedge from a hinge back from the snout, teeth on both jaws
  const hx = sx - L, hy = sy;
  const up: P = [hx + L * 1.12 * Math.cos(-a), hy + L * 1.12 * Math.sin(-a)];
  const dn: P = [hx + L * 1.12 * Math.cos(a * 0.6), hy + L * 1.12 * Math.sin(a * 0.6)];
  const teeth = (from: P, to: P, dir: number) => [0.25, 0.45, 0.65, 0.85].map((f, i) => {
    const x = hx + (to[0] - hx) * f, y = hy + (to[1] - hy) * f;
    return <path key={i} d={`M ${x - 9} ${y} L ${x} ${y + dir * 18} L ${x + 9} ${y} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} />;
  });
  return (
    <g opacity={Math.min(1, k)}>
      <path d={`M ${hx} ${hy} L ${up[0]} ${up[1]} L ${dn[0]} ${dn[1]} Z`} fill="#7a1f1f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {teeth(c.snout, up, 1)}
      {teeth(c.snout, dn, -1)}
      <Eye x={c.eye[0]} y={c.eye[1]} r={size * 0.032} blink={blink} look={look} />
    </g>
  );
};
const props = { CROC, CARIB };
export default props;
