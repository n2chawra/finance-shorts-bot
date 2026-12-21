/**
 * S-20261222-wa-3 (Story, quiz): "Which country has the most islands?" Sweden / Indonesia / Philippines, no answer
 * marked. The picture is a neutral archipelago seen from a plane on a clear afternoon: a sea studded with islands of
 * every size, some sandy, some bare rock, all wooded, fading into the distance, a few boats with wakes for size. It is
 * no place in particular, so it gives none of the three away.
 *
 * Drawn in perspective on the sea's flat plane: ground points (X across, Z ahead, camera height 1) go to the screen by
 * a pinhole camera looking down, its horizon above the frame, so far islands are smaller and flatter.
 */
import React from "react";

import { BRANDS, Choices, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { INK, rng, shade } from "../../flat/kit";
import { OPTIONS } from "./art-20261222-wa";

const brand = BRANDS["geography-maps-geopolitical-mysteries"];
const KIND = "story" as const;
const W = 1080, H = 1920;

type P = [number, number];
/** The camera: focal length in px, the horizon's screen y (above the frame). */
const F = 1100, YH = -520;
const pr = (X: number, Z: number, h = 0): P => [W / 2 + (F * X) / Z, YH + (F * (1 - h)) / Z];
const Z_NEAR = F / (H + 60 - YH), Z_FAR = F / (0 - 40 - YH);

/** boats: a hull, a cabin, a wake fanning out behind; no island is put on one */
const BOATS: { X: number; Z: number; head: number; len: number }[] = [
  { X: 0.05, Z: 0.78, head: -0.6, len: 0.016 }, { X: -0.16, Z: 1.0, head: 2.5, len: 0.012 }, { X: 0.26, Z: 1.25, head: -1.3, len: 0.022 },
];

type Island = { X: number; Z: number; r: number; hgt: number; sandy: boolean; seed: string; amp: number[]; ph: number[]; stretch: number; rot: number };
/** a seeded spread of islands of every size, none on top of another */
const ISLANDS: Island[] = (() => {
  const rr = rng("wa3-islands"), out: Island[] = [];
  for (let tries = 0; tries < 12000 && out.length < 170; tries++) {
    const v = rr(), Z = Z_NEAR + (Z_FAR - Z_NEAR) * Math.pow(v, 0.8);
    const half = (W / 2 + 120) * Z / F, X = (rr() * 2 - 1) * half;
    const big = rr();
    const r = 0.0035 + Math.pow(big, 2.7) * 0.07;
    if (out.some((o) => Math.hypot(o.X - X, (o.Z - Z) * 0.9) < (o.r + r) * 1.3 + 0.004)) continue;
    if (BOATS.some((bt) => { const c = Math.cos(bt.head), sn = Math.sin(bt.head); return [0, -2, -4, -6].some((u) => Math.hypot(bt.X + u * bt.len * c - X, bt.Z + u * bt.len * sn - Z) < r * 1.6 + bt.len * 2.5); })) continue;
    const seed = `isl${out.length}`, s = rng(seed);
    out.push({ X, Z, r, hgt: 0.0015 + r * (0.1 + s() * 0.12), sandy: s() < 0.45, seed, amp: [0.16, 0.12, 0.08, 0.06, 0.05, 0.04].map((a) => a * (0.5 + s())),
      ph: Array.from({ length: 6 }, () => s() * 6.28), stretch: 0.7 + s() * 0.9, rot: s() * 3.14 });
  }
  return out.sort((a, b) => b.Z - a.Z);
})();

/** an island's coast as a ground ring scaled by k (and pushed out by `grow`), with its own wobble */
const ring = (o: Island, k: number, extra = 0, ph = 0, n = 72): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    let m = 1;
    o.amp.forEach((amp, j) => { m += amp * Math.sin((j + 2) * a + o.ph[j]! + ph * (j + 1)); });
    const rr = o.r * (k * m + extra);
    const lx = Math.cos(a) * rr * o.stretch, lz = Math.sin(a) * rr / o.stretch;
    pts.push([o.X + lx * Math.cos(o.rot) - lz * Math.sin(o.rot), o.Z + lx * Math.sin(o.rot) + lz * Math.cos(o.rot)]);
  }
  return pts;
};
const poly = (g: [number, number][], h = 0, dx = 0, dy = 0) => `M${g.map(([X, Z]) => { const [x, y] = pr(X, Z, h); return `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`; }).join("L")}Z`;
const scaleAt = (Z: number) => F / Z;   // px per ground unit at depth Z

const SAND = "#ecd9a6", ROCK = "#9d917f", ROCK_DARK = "#6d6253", GREEN = "#4f8a3c", GREEN_DARK = "#2f5f2b";

const IslandArt: React.FC<{ o: Island }> = ({ o }) => {
  const s = scaleAt(o.Z), sh = Math.max(3, s * o.r * 0.18);
  const coast = ring(o, 1), green = ring(o, o.sandy ? 0.72 : 0.84, 0, 0.7);
  const fog = Math.min(0.45, Math.max(0, (o.Z - Z_NEAR) / (Z_FAR - Z_NEAR)) * 0.5);
  const tr = rng(`${o.seed}t`), trees: { x: number; y: number; r: number }[] = [];
  const nT = Math.min(260, Math.round(o.r * 4200));
  for (let i = 0; i < nT; i++) {
    const a = tr() * 6.28, d = Math.sqrt(tr()) * (o.sandy ? 0.6 : 0.72);
    const lx = Math.cos(a) * d * o.r * o.stretch, lz = Math.sin(a) * d * o.r / o.stretch;
    const X = o.X + lx * Math.cos(o.rot) - lz * Math.sin(o.rot), Z = o.Z + lx * Math.sin(o.rot) + lz * Math.cos(o.rot);
    const [x, y] = pr(X, Z, o.hgt * 1.15);
    trees.push({ x, y, r: Math.max(1.4, s * 0.0017 * (0.7 + tr() * 0.7)) });
  }
  trees.sort((a, b) => a.y - b.y);
  return (
    <g>
      {/* its shadow on the water, light from the top left */}
      <path d={poly(coast, 0, sh * 1.6, sh * 0.9)} fill="#0b3550" opacity={0.28} />
      {/* foam where the swell meets the shore */}
      <path d={poly(ring(o, 1, 0.08))} fill="none" stroke="#ffffff" strokeWidth={Math.max(1, s * 0.0016)} opacity={0.55} />
      {/* the shore's side face, then the top */}
      <path d={poly(coast)} fill={o.sandy ? shade(SAND, -0.25) : ROCK_DARK} stroke={INK} strokeWidth={Math.max(1, s * 0.0011)} strokeLinejoin="round" />
      <path d={poly(coast, o.hgt * 0.45)} fill={o.sandy ? SAND : ROCK} />
      <path d={poly(ring(o, o.sandy ? 0.86 : 0.93, 0, 0.3), o.hgt * 0.7)} fill={o.sandy ? shade(SAND, -0.06) : shade(ROCK, -0.08)} />
      <path d={poly(green, o.hgt)} fill={GREEN} stroke={GREEN_DARK} strokeWidth={Math.max(0.8, s * 0.0009)} strokeLinejoin="round" />
      {trees.map((t, i) => (
        <g key={i}>
          <circle cx={t.x + t.r * 0.35} cy={t.y + t.r * 0.35} r={t.r} fill={GREEN_DARK} />
          <circle cx={t.x} cy={t.y} r={t.r * 0.85} fill={i % 3 ? "#5c9a45" : "#46803a"} />
          <circle cx={t.x - t.r * 0.3} cy={t.y - t.r * 0.3} r={t.r * 0.35} fill="#8cc266" opacity={0.7} />
        </g>
      ))}
      {fog > 0.02 ? <path d={poly(coast, o.hgt * 0.5)} fill="#cfe9f2" opacity={fog} transform="translate(0 -1)" /> : null}
    </g>
  );
};

/** shallows: two turquoise halos round every island, blurred together */
const Shallows: React.FC = () => (
  <g>
    <g filter="url(#blur3)" opacity={0.55}>{ISLANDS.map((o) => <path key={o.seed} d={poly(ring(o, 1, 0.55))} fill="#3fb6c3" />)}</g>
    <g filter="url(#blur3s)" opacity={0.75}>{ISLANDS.map((o) => <path key={o.seed} d={poly(ring(o, 1, 0.22))} fill="#7fdccf" />)}</g>
  </g>
);

/** small waves on the open sea, smaller and closer together into the distance */
const Ripples: React.FC = () => {
  const r = rng("wa3-ripples");
  return (
    <g stroke="#ffffff" strokeLinecap="round" fill="none">
      {Array.from({ length: 900 }, (_, i) => {
        const Z = Z_NEAR + (Z_FAR - Z_NEAR) * Math.pow(r(), 0.7), X = (r() * 2 - 1) * (W / 2 + 60) * Z / F;
        const [x, y] = pr(X, Z), s = scaleAt(Z), len = s * (0.006 + r() * 0.01);
        return <path key={i} d={`M${x - len},${y} q${len},${-len * 0.18} ${len * 2},0`} strokeWidth={Math.max(1, s * 0.0009)} opacity={0.12 + r() * 0.16} />;
      })}
    </g>
  );
};

const Boat: React.FC<{ b: (typeof BOATS)[number] }> = ({ b }) => {
  const s = scaleAt(b.Z), c = Math.cos(b.head), sn = Math.sin(b.head);
  const at = (u: number, v: number, h = 0) => pr(b.X + u * c - v * sn, b.Z + u * sn + v * c, h);
  const L = b.len, Wd = L * 0.34;
  const hull = [at(L * 0.5, 0), at(L * 0.2, Wd / 2), at(-L * 0.5, Wd / 2), at(-L * 0.5, -Wd / 2), at(L * 0.2, -Wd / 2)];
  const cab = [at(L * 0.1, Wd * 0.28, 0.0008), at(-L * 0.3, Wd * 0.28, 0.0008), at(-L * 0.3, -Wd * 0.28, 0.0008), at(L * 0.1, -Wd * 0.28, 0.0008)];
  const d = (ps: P[]) => `M${ps.map((p) => p.map((v) => v.toFixed(1)).join(",")).join("L")}Z`;
  // the wake: a widening fan of foam behind the stern, brightest near the boat
  const wake = [at(-L * 0.5, Wd * 0.5), at(-L * 7, L * 2.4), at(-L * 7, L * 1.9), at(-L * 0.9, 0), at(-L * 7, -L * 1.9), at(-L * 7, -L * 2.4), at(-L * 0.5, -Wd * 0.5)];
  const core = [at(-L * 0.5, Wd * 0.35), at(-L * 5, L * 0.35), at(-L * 5, -L * 0.35), at(-L * 0.5, -Wd * 0.35)];
  return (
    <g>
      <defs>
        <linearGradient id={`wk${b.len}`} gradientUnits="userSpaceOnUse" x1={at(-L * 0.5, 0)[0]} y1={at(-L * 0.5, 0)[1]} x2={at(-L * 7, 0)[0]} y2={at(-L * 7, 0)[1]}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.75} /><stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={d(wake)} fill={`url(#wk${b.len})`} />
      <path d={d(core)} fill={`url(#wk${b.len})`} opacity={0.8} />
      <path d={d(hull)} fill="#0b3550" opacity={0.3} transform={`translate(${s * 0.003} ${s * 0.002})`} />
      <path d={d(hull)} fill="#ffffff" stroke={INK} strokeWidth={Math.max(1, s * 0.0012)} strokeLinejoin="round" />
      <path d={d(cab)} fill="#d7e4ec" stroke={INK} strokeWidth={Math.max(0.8, s * 0.0009)} />
    </g>
  );
};

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs>
      <linearGradient id="sea3" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6fb4d6" /><stop offset="35%" stopColor="#2e86b8" /><stop offset="100%" stopColor="#135c8c" />
      </linearGradient>
      <radialGradient id="sun3" cx="15%" cy="0%" r="80%">
        <stop offset="0%" stopColor="#fff3cf" stopOpacity={0.55} /><stop offset="100%" stopColor="#fff3cf" stopOpacity={0} />
      </radialGradient>
      <filter id="blur3" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={14} /></filter>
      <filter id="blur3s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={5} /></filter>
    </defs>
    <rect width={W} height={H} fill="url(#sea3)" />
    <Ripples />
    <Shallows />
    {ISLANDS.map((o) => <IslandArt key={o.seed} o={o} />)}
    {BOATS.map((b, i) => <Boat key={i} b={b} />)}
    <rect width={W} height={H} fill="url(#sun3)" />
  </svg>
);

const Story: React.FC = () => (
  <Slide kind={KIND} bg="#135c8c" art={<Art />}>
    <Scrim top={300} color="10,48,78" />
    <Scrim bottom={1080} color="8,38,64" />
    <Headline kind={KIND} y={950} size={78} accent={brand.accent}>Which country has the <b>most islands?</b></Headline>
    <Choices kind={KIND} brand={brand} options={OPTIONS} y={1150} size={50} />
    <Foot kind={KIND} brand={brand} source="Answer in the next Story" />
  </Slide>
);

const item: SocialItem = { channel: "geography-maps-geopolitical-mysteries", kind: KIND, slides: [Story] };
export default item;
