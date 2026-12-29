/**
 * What goes wrong in a room, at the room's size (owner, 2026-12-29: "the burst is a small red circle"): water spraying
 * from a split (`Spray`), a sheet of it spreading over the floor (`FloorWater`), frost creeping over a surface
 * (`FrostCreep`), breath in cold air (`Breath`), drops falling and ringing where they land (`Drops`), a ceiling stain
 * that swells, drips and gives way (`CeilingStain`), steam (`Steam`). All are pure functions of `t` (story frames).
 */
import React, { useId } from "react";
import { Glow, INK, rng } from "../kit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const WATER = "#5cb8f7";

/** Water under pressure from a split at (`x`, `y`): a hard white core, streaks fanning `spread` degrees round `angle`
 * (0 = right, -90 = up), falling off under gravity over `reach` px, droplets and a mist. `k` 0..1 its strength. */
export const Spray: React.FC<{ x: number; y: number; angle?: number; spread?: number; reach?: number; k: number; t: number; seed?: string; n?: number; mist?: boolean }> = ({ x, y, angle = -60, spread = 50, reach = 520, k, t, seed = "spray", n = 34, mist = true }) => {
  const q = clamp01(k);
  if (q <= 0.01) return null;
  const R = rng(seed);
  const parts = Array.from({ length: n }, () => ({ a: (R() - 0.5), ph: R(), sp: 0.035 + R() * 0.03, w: 0.5 + R(), drop: R() }));
  const rad = (d: number) => (d * Math.PI) / 180;
  const pos = (a: number, u: number): [number, number] => {
    const d = reach * q * u, ang = rad(angle + a * spread);
    return [x + Math.cos(ang) * d, y + Math.sin(ang) * d + reach * 0.55 * u * u];
  };
  return (
    <g data-probe="skip">
      {mist ? <Glow x={x + Math.cos(rad(angle)) * reach * 0.3 * q} y={y + Math.sin(rad(angle)) * reach * 0.3 * q} r={reach * 0.55 * q} color="#cfe9ff" o={0.35 * q} /> : null}
      {parts.map((p, i) => {
        const u = (t * p.sp + p.ph) % 1, [px, py] = pos(p.a, u), [qx, qy] = pos(p.a, Math.max(0, u - 0.13));
        const o = (1 - u * 0.75) * q;
        return p.drop > 0.72
          ? <circle key={i} cx={px} cy={py} r={5 + 7 * p.w * (0.4 + u)} fill={i % 3 ? "#dff1ff" : WATER} opacity={o} />
          : <line key={i} x1={qx} y1={qy} x2={px} y2={py} stroke={i % 4 === 0 ? WATER : "#f4fbff"} strokeWidth={(4 + 7 * p.w) * (1 - u * 0.5)} strokeLinecap="round" opacity={o} />;
      })}
    </g>
  );
};

/** A sheet of water spreading over a floor from (`x`, `y`): `k` 0 → 1 grows it to `rx` × `ry` (a floor seen from the
 * front is flattened: ry about a third of rx), its rim lobed and creeping, ripples running out from the source, a long
 * glint of the room's light on it (`glint`). `k` back toward 0 runs it back (a rewind). */
export const FloorWater: React.FC<{ x: number; y: number; rx: number; ry: number; k: number; t: number; seed?: string; color?: string; glint?: string; clip?: string; ripples?: number }> = ({ x, y, rx, ry, k, t, seed = "floor", color = "#4a9fe6", glint = "#cfe2ff", clip, ripples = 1 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const q = clamp01(k);
  if (q <= 0.01) return null;
  const R = rng(seed);
  const lobes = Array.from({ length: 5 }, () => ({ n: 2 + Math.floor(R() * 5), ph: R() * 6.28, amp: 0.03 + R() * 0.05 }));
  const rim = (s: number) => Array.from({ length: 73 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const w = 1 + lobes.reduce((acc, l) => acc + l.amp * Math.sin(a * l.n + l.ph + t / 40), 0);
    return `${(x + Math.cos(a) * rx * q * s * w).toFixed(1)},${(y + Math.sin(a) * ry * q * s * w).toFixed(1)}`;
  }).join(" L");
  return (
    <g clipPath={clip} data-probe="skip">
      <defs><clipPath id={`fw${id}`}><path d={`M${rim(1)} Z`} /></clipPath></defs>
      <path d={`M${rim(1.03)} Z`} fill="#0b1a3a" opacity={0.3} />
      <path d={`M${rim(1)} Z`} fill={color} opacity={0.78} />
      <g clipPath={`url(#fw${id})`}>
        <ellipse cx={x} cy={y + ry * q * 0.25} rx={rx * q * 0.8} ry={ry * q * 0.55} fill="#1d5fb8" opacity={0.35} />
        {ripples > 0 ? [0, 1, 2, 3].map((i) => {
          const u = ((t / 46) + i / 4) % 1;
          return <ellipse key={i} cx={x} cy={y} rx={rx * q * u} ry={ry * q * u} fill="none" stroke="#e6f4ff" strokeWidth={5 * (1 - u) + 1.5} opacity={0.6 * (1 - u) * ripples} />;
        }) : null}
        {/* the light of the room lying on it */}
        {[0, 1, 2].map((i) => <rect key={i} x={x - rx * q * (0.5 - i * 0.12) + 14 * Math.sin(t / 19 + i * 2)} y={y + ry * q * (0.18 + i * 0.22)} width={rx * q * (0.9 - i * 0.2)} height={7} rx={3.5} fill={glint} opacity={0.5 - i * 0.12} />)}
      </g>
      <path d={`M${rim(1)} Z`} fill="none" stroke="#dff0ff" strokeWidth={4} opacity={0.7} />
    </g>
  );
};

/** Frost creeping over a surface (a window pane, a stud, a wall): ferns of ice growing in from one side of the box as
 * `k` goes 0 → 1, over a white bloom. `from` is the cold side. */
export const FrostCreep: React.FC<{ x: number; y: number; w: number; h: number; k: number; from?: "left" | "right" | "bottom" | "top"; seed?: string; n?: number; size?: number; clip?: string }> = ({ x, y, w, h, k, from = "left", seed = "frost", n = 26, size = 60, clip }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const q = clamp01(k);
  if (q <= 0.01) return null;
  const R = rng(seed);
  const ferns = Array.from({ length: n }, () => ({ u: R(), v: R(), a: (R() - 0.5) * 1.2, l: 0.5 + R() * 0.8 }));
  const horiz = from === "left" || from === "right";
  const base = from === "left" ? 0 : from === "right" ? 180 : from === "bottom" ? -90 : 90;
  const g = { x1: from === "right" ? 1 : 0, y1: from === "bottom" ? 1 : 0, x2: from === "left" ? 1 : 0, y2: from === "top" ? 1 : 0 };
  return (
    <g clipPath={clip} data-probe="skip">
      <defs><linearGradient id={`fr${id}`} {...g}><stop offset="0" stopColor="#ffffff" stopOpacity="0.85" /><stop offset={Math.max(0.05, q * 0.9)} stopColor="#ffffff" stopOpacity="0.35" /><stop offset={Math.min(1, q * 1.15 + 0.05)} stopColor="#ffffff" stopOpacity="0" /></linearGradient></defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#fr${id})`} />
      {ferns.map((f, i) => {
        const along = f.u * 1.05;                         // how far from the cold side this fern is rooted
        if (along > q) return null;
        const grow = clamp01((q - along) / 0.22), l = size * f.l * grow;
        const px = horiz ? (from === "left" ? x + w * along : x + w * (1 - along)) : x + w * f.v;
        const py = horiz ? y + h * f.v : (from === "top" ? y + h * along : y + h * (1 - along));
        const a = ((base + f.a * 60) * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
        const br = (u: number, s: number) => `M${px + dx * l * u},${py + dy * l * u} l${(dx * 0.5 - dy * s) * l * 0.38},${(dy * 0.5 + dx * s) * l * 0.38}`;
        return <path key={i} d={`M${px},${py} l${dx * l},${dy * l} ${br(0.3, 1)} ${br(0.3, -1)} ${br(0.55, 1)} ${br(0.55, -1)} ${br(0.8, 0.8)} ${br(0.8, -0.8)}`} fill="none" stroke="#ffffff" strokeWidth={Math.max(2, size * 0.055)} strokeLinecap="round" opacity={0.9} />;
      })}
    </g>
  );
};

/** A breath in cold air from a mouth at (`x`, `y`) toward `dir`: `p` 0 → 1 is one puff (loop it: `(t % 70) / 70`). */
export const Breath: React.FC<{ x: number; y: number; p: number; dir?: 1 | -1; s?: number }> = ({ x, y, p, dir = 1, s = 1 }) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <g opacity={0.5 * Math.sin(Math.PI * p)} style={{ mixBlendMode: "screen" }} data-probe="skip">
      {[0, 1, 2].map((i) => <circle key={i} cx={x + dir * s * (30 + i * 34) * p * 1.6} cy={y - s * (6 + i * 10) * p} r={s * (14 + i * 9) * (0.5 + p)} fill="#dfeaff" />)}
    </g>
  );
};

/** Drops falling from (`x`, `y0`) to `y1` every `period` frames, a ring spreading where each lands. `k` 0 stops them. */
export const Drops: React.FC<{ x: number; y0: number; y1: number; t: number; period?: number; k?: number; r?: number; ring?: number }> = ({ x, y0, y1, t, period = 26, k = 1, r = 9, ring = 60 }) => {
  if (k <= 0 || t < 0) return null;
  const u = (t % period) / period, fall = 0.55;
  const hang = clamp01(u / (1 - fall)), drop = clamp01((u - (1 - fall)) / fall);
  const y = y0 + (y1 - y0) * drop * drop;
  const landed = t >= period ? clamp01(u / 0.6) : -1;
  return (
    <g data-probe="skip">
      <path d={`M${x},${y - r * (1.4 + hang * 0.8)} Q${x + r},${y - r * 0.2} ${x},${y + r * hang} Q${x - r},${y - r * 0.2} ${x},${y - r * (1.4 + hang * 0.8)} Z`} fill={WATER} stroke={INK} strokeWidth={2.5} opacity={k} />
      <circle cx={x - r * 0.25} cy={y - r * 0.2} r={r * 0.22} fill="#ffffff" opacity={0.8 * k} />
      {landed >= 0 && landed < 1 ? <ellipse cx={x} cy={y1} rx={ring * landed} ry={ring * 0.3 * landed} fill="none" stroke="#e6f4ff" strokeWidth={4 * (1 - landed) + 1} opacity={(1 - landed) * k} /> : null}
    </g>
  );
};

/** Steam or smoke rising from (`x`, `y`), bending with `wind` (px sideways per 100 px of rise). */
export const Steam: React.FC<{ x: number; y: number; t: number; h?: number; k?: number; wind?: number; color?: string; s?: number }> = ({ x, y, t, h = 260, k = 1, wind = 30, color = "#e8eefc", s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g style={{ mixBlendMode: "screen" }} data-probe="skip">
      {[0, 1, 2, 3, 4].map((i) => {
        const u = ((t / 90) + i / 5) % 1;
        return <circle key={i} cx={x + (wind * h * u * u) / 100 + 10 * s * Math.sin(t / 14 + i * 2)} cy={y - h * u} r={s * (12 + 34 * u)} fill={color} opacity={0.34 * (1 - u) * k} />;
      })}
    </g>
  );
};

/**
 * A ceiling taking water from above, seen from the room: a stain blooms at (`x`, `y`) on the ceiling line (`k` 0..0.4),
 * darkens and sags into a belly with drops falling to `floor` (0.4..0.8), then gives way (0.8..1): the belly tears, a
 * slab of wet drywall hangs by its paper and water pours through. `w` is the stain's full width.
 */
export const CeilingStain: React.FC<{ x: number; y: number; w: number; k: number; t: number; floor: number; seed?: string }> = ({ x, y, w, k, t, floor, seed = "stain" }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const q = clamp01(k);
  if (q <= 0.01) return null;
  const R = rng(seed);
  const edge = Array.from({ length: 9 }, () => 0.75 + R() * 0.5);
  const grow = clamp01(q / 0.4), sag = clamp01((q - 0.4) / 0.4), fail = clamp01((q - 0.8) / 0.2);
  const hw = (w / 2) * (0.25 + 0.75 * grow), belly = w * 0.16 * sag * (1 - fail * 0.4);
  const stain = `M${x - hw},${y} ${edge.map((e, i) => { const u = (i + 1) / 10; return `L${x - hw + hw * 2 * u},${y + 26 * e * grow * Math.sin(Math.PI * u) + belly * Math.pow(Math.sin(Math.PI * u), 2)}`; }).join(" ")} L${x + hw},${y} Z`;
  return (
    <g data-probe="skip">
      <defs><linearGradient id={`st${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6a3c" stopOpacity={0.55 + 0.3 * sag} /><stop offset="1" stopColor="#5b4424" stopOpacity={0.75 + 0.2 * sag} /></linearGradient></defs>
      <path d={stain} fill={`url(#st${id})`} stroke="#4a3518" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - hw * 0.6},${y + 8} q${hw * 0.6},${14 + belly * 0.7} ${hw * 1.2},0`} fill="none" stroke="#c9a56a" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
      {sag > 0 && fail < 1 ? [-0.4, 0.05, 0.45].map((u, i) => <Drops key={i} x={x + hw * u} y0={y + belly * (1 - Math.abs(u)) + 14} y1={floor} t={t + i * 9} period={30 - 12 * sag} r={8} ring={46} />) : null}
      {fail > 0 ? (
        <g>
          <path d={`M${x - hw * 0.5},${y} L${x + hw * 0.5},${y} L${x + hw * 0.38},${y + 34} L${x - hw * 0.42},${y + 28} Z`} fill="#1a1626" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <g transform={`rotate(${68 * fail} ${x - hw * 0.5} ${y})`}>
            <rect x={x - hw * 0.5} y={y} width={hw} height={30} fill="#d9cdb4" stroke={INK} strokeWidth={5} />
            <rect x={x - hw * 0.5} y={y + 22} width={hw} height={8} fill="#7b5f35" />
          </g>
          <path d={`M${x - hw * 0.2},${y + 20} L${x + hw * 0.3},${y + 20} L${x + hw * 0.42 + 12 * Math.sin(t / 3)},${floor} L${x - hw * 0.3 + 10 * Math.sin(t / 4)},${floor} Z`} fill={WATER} opacity={0.75 * fail} />
          <path d={`M${x},${y + 24} L${x + 8 * Math.sin(t / 2.5)},${floor}`} stroke="#e6f4ff" strokeWidth={9} opacity={0.7 * fail} strokeDasharray="40 26" strokeDashoffset={-t * 22} />
          <Spray x={x + hw * 0.05} y={floor} angle={-90} spread={150} reach={hw * 1.6} k={fail} t={t} seed={`${seed}s`} n={22} mist={false} />
        </g>
      ) : null}
    </g>
  );
};

/** A point `u` (0..1) along a jet's arc: out along `angle` for `reach` px, falling `drop` px by its end. */
export const jetAt = (j: { x: number; y: number; angle: number; reach: number; drop: number }, u: number): [number, number] => {
  const a = (j.angle * Math.PI) / 180;
  return [j.x + Math.cos(a) * j.reach * u, j.y + Math.sin(a) * j.reach * u + j.drop * u * u];
};

/**
 * Water under pressure as a real jet (owner, 2026-12-29: "white cones like torch beams"): a solid stream leaving
 * (`x`, `y`) along `angle`, arcing over under gravity (`reach` out, `drop` down by its end), thin and glassy at the root,
 * widening and tearing into ropes, then into droplets, with mist round the break-up and a crown of splash where it
 * lands (`splash` 0..1). `w` its width at the root, `k` 0..1 its strength (it shortens and sags as the pressure dies).
 */
export const Jet: React.FC<{ x: number; y: number; angle: number; reach: number; drop: number; w?: number; k: number; t: number; seed?: string; splash?: number; mist?: number }> = ({ x, y, angle, reach, drop, w = 26, k, t, seed = "jet", splash = 1, mist = 1 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const q = clamp01(k);
  if (q <= 0.02) return null;
  const j = { x, y, angle, reach: reach * (0.35 + 0.65 * q), drop: drop * (0.8 + 0.5 * (1 - q)) };
  const N = 26, solid = 0.66;
  const P = Array.from({ length: N + 1 }, (_, i) => {
    const u = (i / N) * solid, [px, py] = jetAt(j, u), [qx, qy] = jetAt(j, u + 0.01);
    const L = Math.hypot(qx - px, qy - py) || 1, nx = -(qy - py) / L, ny = (qx - px) / L;
    const ww = (w * (0.5 + 2.6 * u) * (1 + 0.22 * Math.sin(u * 26 - t * 1.1) + 0.12 * Math.sin(u * 61 + t * 0.7))) * (0.5 + 0.5 * q);
    return { px, py, nx, ny, ww, u };
  });
  const side = (s: 1 | -1, f = 1) => P.map((p) => `${(p.px + p.nx * p.ww * 0.5 * s * f).toFixed(1)},${(p.py + p.ny * p.ww * 0.5 * s * f).toFixed(1)}`);
  const ribbon = `M${side(1).join(" L")} L${side(-1).reverse().join(" L")} Z`;
  const R = rng(seed);
  const ropes = Array.from({ length: 5 }, () => ({ off: R() * 2 - 1, ph: R() * 6.28 }));
  const drops = Array.from({ length: 30 }, () => ({ ph: R(), off: R() * 2 - 1, r: 0.4 + R(), sp: 0.02 + R() * 0.02 }));
  const [ex, ey] = jetAt(j, 1), [mx, my] = jetAt(j, 0.7);
  return (
    <g data-probe="skip">
      <defs>
        <linearGradient id={`jg${id}`} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={mx} y2={my}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.98" /><stop offset="0.5" stopColor="#dff1ff" stopOpacity="0.92" /><stop offset="1" stopColor="#9fd2fb" stopOpacity="0.7" />
        </linearGradient>
        <filter id={`jb${id}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      {mist > 0 ? <Glow x={mx} y={my} r={reach * 0.42} color="#cfe6ff" o={0.34 * q * mist} /> : null}
      <path d={ribbon} fill="#bfe0ff" opacity={0.5 * q} filter={`url(#jb${id})`} />
      <path d={ribbon} fill={`url(#jg${id})`} />
      {/* glassy streaks inside the stream, running with it */}
      {ropes.map((r, i) => <path key={i} d={`M${P.filter((_, n) => n % 2 === 0).map((p) => `${(p.px + p.nx * p.ww * 0.36 * r.off * Math.sin(p.u * 9 + r.ph + t * 0.2)).toFixed(1)},${(p.py + p.ny * p.ww * 0.36 * r.off).toFixed(1)}`).join(" L")}`} fill="none" stroke={i % 2 ? "#6fb7f2" : "#ffffff"} strokeWidth={i % 2 ? 3 : 4} opacity={i % 2 ? 0.55 : 0.85} strokeLinecap="round" strokeDasharray="46 22" strokeDashoffset={-t * 26 - i * 17} />)}
      {/* where it tears: ropes, then drops, to the landing */}
      {drops.map((d, i) => {
        const u = solid * 0.8 + (1 - solid * 0.8) * ((t * d.sp + d.ph) % 1), [px, py] = jetAt(j, u), [bx, by] = jetAt(j, u - 0.04);
        const sp = w * (1.4 + 2.2 * u) * d.off * 0.5, L = Math.hypot(px - bx, py - by) || 1, nx = -(py - by) / L, ny = (px - bx) / L;
        return <line key={i} x1={bx + nx * sp} y1={by + ny * sp} x2={px + nx * sp * 1.15} y2={py + ny * sp * 1.15} stroke={i % 3 ? "#f4fbff" : "#8cc8f7"} strokeWidth={(5 + 9 * d.r) * (0.5 + 0.5 * q)} strokeLinecap="round" opacity={0.92 - 0.35 * u} />;
      })}
      {splash > 0 ? (
        <g>
          <Glow x={ex} y={ey - 20} r={w * 6} color="#d9ecff" o={0.4 * q * splash} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = Math.PI * (1.08 + 0.84 * (i / 15)), u = ((t * 0.045 + i * 0.37) % 1), d = w * (1.5 + 5.5 * u) * splash;
            const px = ex + Math.cos(a) * d * 1.5, py = ey + Math.sin(a) * d - 0 + w * 5 * u * u;
            return <circle key={i} cx={px} cy={py} r={(4 + (i % 4) * 2.6) * (1 - u * 0.5)} fill={i % 3 ? "#f4fbff" : "#8cc8f7"} opacity={(1 - u) * q} />;
          })}
          <ellipse cx={ex} cy={ey} rx={w * 3.4} ry={w * 0.9} fill="#eef7ff" opacity={0.55 * q * splash} />
        </g>
      ) : null}
    </g>
  );
};

/**
 * A room's floor going under water, seen from the room: a sheet that starts along the wall line `y0` and creeps toward
 * the viewer as `k` goes 0 → 1 (to `y1`), across the whole width, its leading edge lobed and wet (the boards darken
 * just ahead of it), never an outlined shape. On it: the window's light as a broken column of reflections
 * (`reflect` {x, w, color}), a second light (`warm` {x, w, color}: a lit doorway), rings running out from where water
 * lands (`src`), small glints drifting. The floor shows through it.
 */
export const FloodFloor: React.FC<{
  y0: number; y1?: number; x0?: number; x1?: number; k: number; t: number; seed?: string; color?: string;
  reflect?: { x: number; w: number; color?: string; o?: number }; warm?: { x: number; w: number; color?: string; o?: number }; src?: [number, number]; rings?: number;
}> = ({ y0, y1 = 2140, x0 = -420, x1 = 1500, k, t, seed = "flood", color = "#3f8fe0", reflect, warm, src, rings = 1 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const q = clamp01(k);
  if (q <= 0.01) return null;
  const R = rng(seed);
  const lobes = Array.from({ length: 5 }, () => ({ n: 1.5 + R() * 5, ph: R() * 6.28, amp: 0.04 + R() * 0.05 }));
  const front = (x: number, extra = 0) => {
    const u = (x - x0) / (x1 - x0);
    const wv = lobes.reduce((a, l) => a + l.amp * Math.sin(u * l.n * 6.28 + l.ph + t / 55), 0);
    return Math.min(y1, y0 + (y1 - y0) * Math.min(1.3, q * (1.05 + wv) + extra) * (0.82 + 0.3 * Math.sin(u * Math.PI)));
  };
  const xs = Array.from({ length: 41 }, (_, i) => x0 + ((x1 - x0) * i) / 40);
  const sheet = (extra = 0) => `M${x0},${y0} L${x1},${y0} L${xs.slice().reverse().map((x) => `${x.toFixed(0)},${front(x, extra).toFixed(1)}`).join(" L")} Z`;
  const glints = Array.from({ length: 26 }, () => ({ u: R(), v: R(), l: 30 + R() * 90, ph: R() * 6.28 }));
  const col = (c: { x: number; w: number; color?: string; o?: number }, key: string) => Array.from({ length: 9 }, (_, i) => {
    const y = y0 + 26 + i * (34 + i * 5), wob = 16 * Math.sin(t / 13 + i * 1.7), ww = c.w * (1 - i * 0.06) * (0.86 + 0.14 * Math.sin(t / 9 + i));
    return <rect key={`${key}${i}`} x={c.x - ww / 2 + wob} y={y} width={ww} height={12 + i * 2.2} rx={7} fill={c.color ?? "#cfe0ff"} opacity={(c.o ?? 0.6) * (1 - i * 0.085)} />;
  });
  return (
    <g data-probe="skip">
      <defs>
        <clipPath id={`ff${id}`}><path d={sheet()} /></clipPath>
        <linearGradient id={`fg${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c4f9e" stopOpacity="0.9" /><stop offset="0.25" stopColor={color} stopOpacity="0.78" /><stop offset="1" stopColor="#5fa8ea" stopOpacity="0.62" /></linearGradient>
        <filter id={`fb${id}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {/* the boards wet and dark just ahead of the water, then the water */}
      <path d={sheet(0.035)} fill="#0c1430" opacity={0.3} filter={`url(#fb${id})`} />
      <path d={sheet()} fill={`url(#fg${id})`} />
      <g clipPath={`url(#ff${id})`}>
        <g filter={`url(#fb${id})`}>{reflect ? col(reflect, "r") : null}{warm ? col(warm, "w") : null}</g>
        {src && rings > 0 ? [0, 1, 2, 3, 4].map((i) => {
          const u = ((t / 50) + i / 5) % 1;
          return <ellipse key={i} cx={src[0]} cy={src[1]} rx={60 + 620 * u} ry={18 + 190 * u} fill="none" stroke="#e8f4ff" strokeWidth={6 * (1 - u) + 1.5} opacity={0.62 * (1 - u) * rings} />;
        }) : null}
        {glints.map((g, i) => {
          const y = y0 + (y1 - y0) * g.v * g.v, x = x0 + (x1 - x0) * g.u + 18 * Math.sin(t / 21 + g.ph);
          return <rect key={i} x={x} y={y} width={g.l * (0.4 + g.v)} height={3 + 4 * g.v} rx={3} fill="#eaf5ff" opacity={0.2 + 0.25 * Math.abs(Math.sin(t / 17 + g.ph))} />;
        })}
        {/* the creeping edge: a bright meniscus */}
        <path d={`M${xs.map((x) => `${x.toFixed(0)},${(front(x) - 5).toFixed(1)}`).join(" L")}`} fill="none" stroke="#e6f3ff" strokeWidth={7} opacity={q < 1 ? 0.75 : 0} strokeLinecap="round" />
      </g>
    </g>
  );
};
