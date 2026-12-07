/**
 * Nature and weather on the flat kit (owner, 2026-11-30, on v-20261130-12: "Plant and sea bird. Storm making it go
 * down again could have been animated way better than this. It looks very basic."). A director drew a bird as one
 * white stroke, plants as green balls and a storm as grey balls; these are the pieces to use instead. Each one is
 * drawn in the house style (ink outline, one painted shadow tone), lives on its own clock (`t`, story frames) and
 * takes a 0..1 control the beat drives from a spoken word (`k`, `land`, `crash`, `bolt`, `rain`).
 *
 *   <Seabird x={x} y={y} s={60} t={m.t} land={m.lerp([ar, ar + 18], [0, 1])} />
 *   <Sprout x={x} y={y} h={120} k={m.lerp([pl, pl + 20], [0, 1])} t={m.t} seed={2} />
 *   <StormCloud x={300} y={360} w={700} t={m.t} rain={0.8} bolt={m.pulse(st, 8)} />
 *   <Breaker x={x} y={y} s={220} t={m.t} crash={m.lerp([wa, wa + 30], [0, 1])} />
 *   <Debris x={x} y={y} drop={160} k={m.lerp([cl, cl + 24], [0, 1])} />
 *
 * Deterministic: no randomness, everything is a function of the props.
 */
import React from "react";
import { Glow, INK, shade } from "./kit";

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => { const c = clamp(v); return c * c * (3 - 2 * c); };
/** a fixed pseudo-random number in 0..1 for (seed, i) */
const hash = (seed: number, i: number) => { const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ birds

/**
 * A seabird (a gull): white body, grey back and wings with black tips, a yellow beak. Flying it flaps in bursts and
 * glides between them; `land` 0..1 folds the wings, drops the legs and stands it upright. `dir` 1 faces right.
 * `s` is about half the wingspan in pixels.
 */
export const Seabird: React.FC<{ x: number; y: number; s: number; t: number; land?: number; dir?: 1 | -1; phase?: number; back?: string }> = ({
  x, y, s, t, land = 0, dir = 1, phase = 0, back = "#9aa3ad",
}) => {
  const l = ease(land);
  const burst = 0.5 + 0.5 * Math.sin((t + phase * 13) / 22);            // flaps in bursts, glides between
  const flap = Math.sin((t + phase * 7) / 2.6) * (0.25 + 0.75 * burst);
  const lift = flap * (1 - l);
  const bob = (1 - l) * Math.sin((t + phase * 5) / 2.6 + 1.2) * s * 0.06;
  const sw = Math.max(2, s * 0.06);
  // a wing: shoulder -> elbow -> tip, folded against the body when landed
  const wing = (side: 1 | -1) => {
    const ex = side * s * (0.48 - 0.32 * l), ey = -s * (0.08 + 0.35 * lift) + l * s * 0.02;
    const tx = side * s * (1.0 - 0.72 * l), ty = -s * (0.05 + 0.75 * lift) * (1 - l) + l * s * 0.12 + s * 0.12 * (1 - l);
    const d = `M${side * s * 0.06},${-s * 0.06} Q${ex * 0.6},${ey - s * 0.12} ${ex},${ey} Q${(ex + tx) / 2},${(ey + ty) / 2 - s * 0.08} ${tx},${ty} Q${(ex + tx) / 2},${(ey + ty) / 2 + s * 0.1} ${ex * 0.9},${ey + s * 0.12} Q${side * s * 0.2},${s * 0.08} ${side * s * 0.04},${s * 0.08} Z`;
    const tip = `M${tx},${ty} L${tx - side * s * 0.22 * (1 - 0.5 * l)},${ty + s * 0.02} L${tx - side * s * 0.12},${ty + s * 0.12} Z`;
    return (
      <g key={side}>
        <path d={d} fill={side === 1 ? back : shade(back, -0.12)} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <path d={tip} fill="#22232b" stroke={INK} strokeWidth={sw * 0.7} strokeLinejoin="round" />
      </g>
    );
  };
  const tilt = l * -8;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${dir},1) rotate(${tilt})`}>
      {l > 0.4 ? [-1, 1].map((i) => (
        <g key={`leg${i}`} opacity={clamp((l - 0.4) / 0.4)}>
          <line x1={i * s * 0.08} y1={s * 0.16} x2={i * s * 0.1} y2={s * 0.42} stroke="#e89a3c" strokeWidth={Math.max(2, s * 0.05)} strokeLinecap="round" />
          <path d={`M${i * s * 0.1 - s * 0.08},${s * 0.43} L${i * s * 0.1 + s * 0.1},${s * 0.43}`} stroke="#e89a3c" strokeWidth={Math.max(2, s * 0.05)} strokeLinecap="round" />
        </g>
      )) : null}
      {wing(-1)}
      {/* body and tail */}
      <path d={`M${-s * 0.5},${-s * 0.02} L${-s * 0.72},${-s * 0.1 + l * s * 0.12} L${-s * 0.7},${s * 0.08 + l * s * 0.1} Z`} fill="#eef1f4" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <ellipse cx={0} cy={s * 0.02} rx={s * 0.5} ry={s * 0.17} fill="#f6f7f9" stroke={INK} strokeWidth={sw} />
      <ellipse cx={-s * 0.05} cy={s * 0.09} rx={s * 0.36} ry={s * 0.07} fill="#dfe3e8" />
      {/* head, eye, beak */}
      <circle cx={s * 0.48} cy={-s * 0.1} r={s * 0.15} fill="#f6f7f9" stroke={INK} strokeWidth={sw} />
      <circle cx={s * 0.53} cy={-s * 0.13} r={Math.max(1.5, s * 0.03)} fill={INK} />
      <path d={`M${s * 0.6},${-s * 0.09} L${s * 0.82},${-s * 0.06} L${s * 0.6},${-s * 0.02} Z`} fill="#f2b134" stroke={INK} strokeWidth={sw * 0.7} strokeLinejoin="round" />
      <circle cx={s * 0.72} cy={-s * 0.04} r={Math.max(1, s * 0.02)} fill="#d8452f" />
      {wing(1)}
    </g>
  );
};

/** A flock: `n` seabirds flying from (x0, y0) to (x1, y1) as `k` goes 0..1, in a loose V; `land` brings them down. */
export const Flock: React.FC<{ x0: number; y0: number; x1: number; y1: number; k: number; t: number; n?: number; s?: number; land?: number; seed?: number }> = ({
  x0, y0, x1, y1, k, t, n = 5, s = 46, land = 0, seed = 1,
}) => {
  if (k <= 0) return null;
  const dir: 1 | -1 = x1 >= x0 ? 1 : -1;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const lag = i * 0.06, kk = ease((k - lag) / (1 - lag * 0.5));
        if (kk <= 0) return null;
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
        const ox = -dir * row * s * 1.4 + hash(seed, i) * s * 0.6, oy = side * row * s * 0.9;
        const arc = Math.sin(kk * Math.PI) * -s * 1.5;
        const lk = clamp((land - i * 0.08) / 0.6);
        return <Seabird key={i} x={x0 + (x1 - x0) * kk + ox * (1 - lk)} y={y0 + (y1 - y0) * kk + oy * (1 - lk) + arc} s={s * (0.85 + 0.3 * hash(seed + 3, i))} t={t} phase={i * 3 + seed} dir={dir} land={lk} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ plants

/**
 * A plant growing out of the ground at (x, y): the stem draws up on `k`, leaves unfurl one by one along it, and at
 * full height it can open a flower (`flower` colour). It sways on `t`. `h` is its full height in pixels.
 */
export const Sprout: React.FC<{ x: number; y: number; h: number; k: number; t: number; seed?: number; color?: string; flower?: string; leaves?: number }> = ({
  x, y, h, k, t, seed = 1, color = "#5aa35a", flower, leaves = 4,
}) => {
  if (k <= 0) return null;
  const g = ease(k);
  const sway = Math.sin(t / 18 + seed) * h * 0.06 * g;
  const lean = (hash(seed, 1) - 0.5) * h * 0.3;
  const tipX = x + lean * g + sway, tipY = y - h * g;
  const cx = x + lean * 0.2 + sway * 0.4, cy = y - h * 0.55 * g;
  const at = (f: number): [number, number] => {           // a point on the stem's quadratic
    const a = (1 - f) * (1 - f), b = 2 * (1 - f) * f, c = f * f;
    return [a * x + b * cx + c * tipX, a * y + b * cy + c * tipY];
  };
  const sw = Math.max(2, h * 0.025);
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx={h * 0.16} ry={h * 0.04} fill="#000" opacity={0.18} />
      <path d={`M${x},${y} Q${cx},${cy} ${tipX},${tipY}`} fill="none" stroke={INK} strokeWidth={Math.max(5, h * 0.05) + sw * 2} strokeLinecap="round" />
      <path d={`M${x},${y} Q${cx},${cy} ${tipX},${tipY}`} fill="none" stroke={shade(color, -0.15)} strokeWidth={Math.max(5, h * 0.05)} strokeLinecap="round" />
      {Array.from({ length: leaves }).map((_, i) => {
        const f = 0.3 + (i / Math.max(1, leaves)) * 0.62;
        const open = ease((g - f * 0.8) / 0.3);
        if (open <= 0) return null;
        const [lx, ly] = at(f);
        const side = i % 2 ? 1 : -1;
        const len = h * (0.42 - i * 0.05) * open;
        const rot = side * (55 - 15 * open) + Math.sin(t / 14 + i + seed) * 6;
        return (
          <g key={i} transform={`translate(${lx},${ly}) rotate(${rot})`}>
            <path d={`M0,0 Q${len * 0.35},${-len * 0.32} ${len},0 Q${len * 0.35},${len * 0.32} 0,0 Z`} transform="rotate(-90)" fill={i % 2 ? color : shade(color, 0.08)} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
            <path d={`M0,0 L0,${-len * 0.8}`} stroke={shade(color, -0.25)} strokeWidth={Math.max(1.5, sw * 0.6)} />
          </g>
        );
      })}
      {flower && g > 0.85 ? (
        <g transform={`translate(${tipX},${tipY}) scale(${ease((g - 0.85) / 0.15)})`}>
          {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={0} cy={-h * 0.07} rx={h * 0.05} ry={h * 0.08} transform={`rotate(${i * 72 + t * 0.3})`} fill={flower} stroke={INK} strokeWidth={sw} />)}
          <circle r={h * 0.045} fill="#f2b134" stroke={INK} strokeWidth={sw} />
        </g>
      ) : null}
    </g>
  );
};

/** A tuft of grass at (x, y), `w` wide and `h` tall, blades growing on `k` and bending in the wind on `t`. */
export const Tuft: React.FC<{ x: number; y: number; w: number; h: number; k: number; t: number; seed?: number; color?: string; wind?: number }> = ({
  x, y, w, h, k, t, seed = 1, color = "#6aaa4f", wind = 1,
}) => {
  if (k <= 0) return null;
  const n = 7;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const g = ease((k - i * 0.05) / 0.7);
        if (g <= 0) return null;
        const bx = x - w / 2 + (i + 0.5) * (w / n);
        const hh = h * (0.6 + 0.4 * hash(seed, i)) * g;
        const bend = (Math.sin(t / 12 + i * 0.7 + seed) * 0.12 + (i - n / 2) * 0.05) * hh * wind;
        const half = Math.max(3, w / n * 0.4);
        return <path key={i} d={`M${bx - half},${y} Q${bx + bend * 0.3},${y - hh * 0.6} ${bx + bend},${y - hh} Q${bx + bend * 0.3 + half * 0.3},${y - hh * 0.5} ${bx + half},${y} Z`} fill={i % 2 ? color : shade(color, -0.12)} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ weather

/**
 * A storm cloud bank `w` wide whose base sits at y: a light top, a dark belly, drifting on `t`. `rain` 0..1 hangs
 * slanted rain sheets under it; `bolt` 0..1 flashes a lightning strike down to `boltTo` (pixels below the base).
 */
export const StormCloud: React.FC<{ x: number; y: number; w: number; t: number; k?: number; rain?: number; bolt?: number; boltTo?: number; seed?: number; drift?: number; dark?: string }> = ({
  x, y, w, t, k = 1, rain = 0, bolt = 0, boltTo = 500, seed = 1, drift = 0.6, dark = "#4e5462",
}) => {
  if (k <= 0) return null;
  const n = 7;
  const dx = Math.sin(t / 90 + seed) * w * 0.03 + t * drift * 0.2;
  const puffs = Array.from({ length: n }).map((_, i) => {
    const f = i / (n - 1);
    const r = w * (0.11 + 0.08 * Math.sin(f * Math.PI) + 0.03 * hash(seed, i)) * (0.7 + 0.3 * ease(k));
    return { cx: x + dx + (f - 0.5) * w * 0.85, cy: y - r * 0.55 - Math.sin(f * Math.PI) * w * 0.07 + Math.sin(t / 25 + i) * 3, r };
  });
  const light = shade(dark, 0.22), belly = shade(dark, -0.18);
  const sw = Math.max(3, w * 0.008);
  const rainK = clamp(rain) * clamp(k);
  return (
    <g opacity={clamp(k * 1.4)}>
      {rainK > 0 ? (
        <g opacity={0.55 * rainK}>
          {Array.from({ length: 34 }).map((_, i) => {
            const rx = x + dx - w * 0.42 + hash(seed + 7, i) * w * 0.84;
            const fall = ((t * 22 + hash(seed, i) * 400) % 420);
            const ry = y + fall;
            return <line key={i} x1={rx - fall * 0.18} y1={ry} x2={rx - fall * 0.18 - 14} y2={ry + 46} stroke="#cfe3ee" strokeWidth={4} strokeLinecap="round" />;
          })}
          <path d={`M${x + dx - w * 0.4},${y} L${x + dx + w * 0.4},${y} L${x + dx + w * 0.3 - 80},${y + 440} L${x + dx - w * 0.5 - 80},${y + 440} Z`} fill="#9fb4c4" opacity={0.25} />
        </g>
      ) : null}
      {puffs.map((p, i) => <circle key={`o${i}`} cx={p.cx} cy={p.cy} r={p.r + sw} fill={INK} />)}
      {puffs.map((p, i) => <circle key={`d${i}`} cx={p.cx} cy={p.cy} r={p.r} fill={belly} />)}
      {puffs.map((p, i) => <circle key={`m${i}`} cx={p.cx - p.r * 0.08} cy={p.cy - p.r * 0.16} r={p.r * 0.9} fill={dark} />)}
      {puffs.map((p, i) => <circle key={`l${i}`} cx={p.cx - p.r * 0.2} cy={p.cy - p.r * 0.34} r={p.r * 0.6} fill={light} />)}
      {bolt > 0.02 ? (() => {
        const bx = x + dx + (hash(seed, 9) - 0.5) * w * 0.3;
        const pts: [number, number][] = [[bx, y - 6]];
        for (let i = 1; i <= 6; i++) pts.push([bx + (i % 2 ? 1 : -1) * (24 + 18 * hash(seed, i + 20)) + i * 6, y + (boltTo * i) / 6]);
        const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
        return (
          <g opacity={clamp(bolt)}>
            <Glow x={bx} y={y + boltTo * 0.4} r={boltTo * 0.7} color="#fff3b0" o={0.6 * bolt} />
            <path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
            <path d={d} fill="none" stroke="#ffe066" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
            <path d={d} fill="none" stroke="#ffffff" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        );
      })() : null}
    </g>
  );
};

/** Rain over a box (x, y, w, h): slanted streaks falling on `t`, `k` 0..1 how heavy; `snow` turns it to flakes. */
export const Rain: React.FC<{ x?: number; y?: number; w?: number; h?: number; t: number; k: number; slant?: number; snow?: boolean; seed?: number }> = ({
  x = 0, y = 0, w = 1080, h = 1920, t, k, slant = 0.25, snow = false, seed = 2,
}) => {
  if (k <= 0) return null;
  const n = Math.round(30 + 60 * clamp(k));
  return (
    <g opacity={0.75 * clamp(k * 1.5)}>
      {Array.from({ length: n }).map((_, i) => {
        const speed = snow ? 4 + 3 * hash(seed, i) : 26 + 10 * hash(seed, i);
        const fy = (hash(seed + 1, i) * h + t * speed) % h;
        const fx = x + ((hash(seed + 2, i) * w + (snow ? Math.sin(t / 15 + i) * 20 : -fy * slant)) % w + w) % w;
        return snow
          ? <circle key={i} cx={fx} cy={y + fy} r={4 + 4 * hash(seed + 3, i)} fill="#ffffff" stroke="#b9c7d3" strokeWidth={1.5} />
          : <line key={i} x1={fx} y1={y + fy} x2={fx - 40 * slant} y2={y + fy + 40} stroke="#d6e6f0" strokeWidth={3.5} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ the sea

/**
 * A breaking wave whose foot is at (x, y), `s` tall at its peak, travelling toward `dir`. `crash` 0..1: it swells
 * (0-0.45), the lip curls over (0.45-0.65) and it crashes (0.65-1), throwing spray and spreading foam. Loop it with
 * `crash={(m.t % 60) / 60}` for waves that keep coming.
 */
export const Breaker: React.FC<{ x: number; y: number; s: number; t: number; crash: number; dir?: 1 | -1; color?: string }> = ({
  x, y, s, t, crash, dir = 1, color = "#3f8fa6",
}) => {
  const c = clamp(crash);
  const swell = ease(c / 0.45), curl = ease((c - 0.4) / 0.25), fall = ease((c - 0.62) / 0.38);
  const h = s * (0.25 + 0.75 * swell) * (1 - 0.7 * fall);
  const lipX = s * (0.15 + 0.55 * curl) * (1 - 0.3 * fall), lipY = -h + h * (0.25 + 0.55 * curl) * (1 - fall * 0.2);
  const wob = Math.sin(t / 6) * s * 0.02;
  const body = `M${-s * 1.6},0 C${-s * 0.9},0 ${-s * 0.45},${-h} ${0},${-h + wob} C${s * 0.35},${-h - s * 0.05} ${lipX + s * 0.1},${(-h + lipY) / 2 - s * 0.05} ${lipX},${lipY} C${lipX - s * 0.12},${lipY + s * 0.06} ${s * 0.2},${-h * 0.45} ${s * 0.35},0 Z`;
  const face = `M${-s * 0.9},0 C${-s * 0.5},${-h * 0.2} ${-s * 0.2},${-h * 0.7} ${s * 0.05},${-h * 0.82} C${s * 0.12},${-h * 0.5} ${s * 0.2},${-h * 0.25} ${s * 0.3},0 Z`;
  const sw = Math.max(3, s * 0.025);
  return (
    <g transform={`translate(${x},${y}) scale(${dir},1)`}>
      <path d={body} fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={face} fill={shade(color, 0.18)} opacity={0.8} />
      {/* the white crest along the top, thicker as it curls */}
      <path d={`M${-s * 0.35},${-h * 0.9} C${-s * 0.1},${-h - s * 0.04} ${lipX * 0.6},${-h - s * 0.02} ${lipX},${lipY}`} fill="none" stroke="#f4fbfc" strokeWidth={Math.max(6, s * (0.05 + 0.07 * curl))} strokeLinecap="round" />
      {/* streaks on the face */}
      {[0, 1, 2].map((i) => <path key={i} d={`M${-s * (0.7 - i * 0.2)},${-h * (0.15 + i * 0.12)} q${s * 0.15},${-h * 0.12} ${s * 0.3},${-h * 0.1}`} fill="none" stroke="#e7f3f5" strokeWidth={Math.max(3, s * 0.02)} strokeLinecap="round" opacity={0.6} />)}
      {/* spray: drops thrown up and forward as it crashes */}
      {fall > 0 ? Array.from({ length: 14 }).map((_, i) => {
        const a = -Math.PI / 2 + (hash(3, i) - 0.3) * 1.6, v = s * (0.5 + 0.7 * hash(5, i));
        const px = lipX + Math.cos(a) * v * fall, py = lipY + Math.sin(a) * v * fall + s * 1.1 * fall * fall;
        const r = Math.max(3, s * 0.035 * (1 - fall * 0.6) * (0.6 + hash(7, i)));
        return <circle key={i} cx={px} cy={Math.min(py, 0)} r={r} fill="#f4fbfc" stroke={INK} strokeWidth={Math.max(1.5, sw * 0.5)} opacity={1 - fall * 0.5} />;
      }) : null}
      {/* foam spreading at the foot */}
      {c > 0.55 ? [0, 1, 2, 3, 4].map((i) => {
        const fk = ease((c - 0.55 - i * 0.04) / 0.4);
        return fk > 0 ? <ellipse key={`f${i}`} cx={lipX + (i - 2) * s * 0.25 * fk} cy={-s * 0.02} rx={s * (0.18 + 0.25 * fk)} ry={s * 0.07 * (0.5 + fk)} fill="#f4fbfc" stroke={INK} strokeWidth={Math.max(1.5, sw * 0.6)} opacity={0.95 - fk * 0.3} /> : null;
      }) : null}
    </g>
  );
};

/**
 * Chunks breaking off a cliff at (x, y) and falling `drop` pixels into the sea as `k` goes 0..1, tumbling, with a
 * splash ring where each one lands.
 */
export const Debris: React.FC<{ x: number; y: number; drop: number; k: number; n?: number; s?: number; color?: string; seed?: number }> = ({
  x, y, drop, k, n = 5, s = 34, color = "#4a4248", seed = 1,
}) => {
  if (k <= 0) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const start = i * 0.1, kk = clamp((k - start) / 0.55);
        if (kk <= 0) return null;
        const fallK = kk * kk;
        const cx = x + (hash(seed, i) - 0.5) * s * 3 + kk * s * (0.6 + hash(seed + 1, i)), cy = y + fallK * drop;
        const r = s * (0.6 + 0.6 * hash(seed + 2, i));
        const splash = clamp((kk - 0.92) / 0.08) > 0 ? clamp((k - start - 0.5) / 0.35) : 0;
        return (
          <g key={i}>
            {kk < 1 ? (
              <path transform={`translate(${cx},${cy}) rotate(${kk * 260 * (i % 2 ? 1 : -1)})`} d={`M${-r},${-r * 0.4} L${-r * 0.3},${-r} L${r * 0.8},${-r * 0.6} L${r},${r * 0.4} L${0},${r * 0.9} L${-r * 0.9},${r * 0.5} Z`} fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            ) : null}
            {splash > 0 && splash < 1 ? (
              <g opacity={1 - splash}>
                <ellipse cx={cx} cy={y + drop} rx={r * (1 + 2 * splash)} ry={r * 0.4 * (1 + splash)} fill="none" stroke="#f4fbfc" strokeWidth={5} />
                {[-1, 0, 1].map((j) => <circle key={j} cx={cx + j * r * 0.8 * splash} cy={y + drop - r * 1.6 * Math.sin(splash * Math.PI)} r={Math.max(3, r * 0.22)} fill="#f4fbfc" stroke={INK} strokeWidth={2} />)}
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};
