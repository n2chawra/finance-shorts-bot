// Power from the pole to the lamp (2026-12-29, v-20261229-92, How Your House Works): a wooden distribution pole with its
// crossarm, insulators and transformer can; the can cut open (iron core, the big and small coils, the magnetic pulse);
// the meter, the breaker panel, a wall switch and a ceiling lamp; and a copper wire cut open with its electrons rocking
// in place while the push runs through. Pure functions of their props (no clocks).
import React from "react";
import { Ball, Block, Glow, INK, Limb, STROKE, rng, shade } from "./kit";

export const CURRENT = "#ffd23a";
export const MAGNET = "#59b8ff";
export const COPPER = "#d9864a";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** a sagging wire between two points, `sag` px at the middle; `glow` 0..1 lights it, `dash` moves along it with `t` */
export const Wire: React.FC<{ a: [number, number]; b: [number, number]; sag?: number; w?: number; glow?: number; t?: number; color?: string }> = ({ a, b, sag = 40, w = 6, glow = 0, t = 0, color = "#2b2b33" }) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag;
  const d = `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {glow > 0 ? (
        <g opacity={clamp01(glow)}>
          <path d={d} fill="none" stroke={CURRENT} strokeWidth={w + 6} strokeLinecap="round" opacity={0.35} />
          <path d={d} fill="none" stroke={CURRENT} strokeWidth={w * 0.8} strokeLinecap="round" strokeDasharray="20 26" strokeDashoffset={-t * 6} />
        </g>
      ) : null}
    </g>
  );
};

/** a glowing pulse travelling along the same curve as `Wire`, at `p` 0..1 of its length */
export function wirePoint(a: [number, number], b: [number, number], sag: number, p: number): [number, number] {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag;
  const u = clamp01(p);
  return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * my + u * u * b[1]];
}

export const Pulse: React.FC<{ x: number; y: number; r?: number; k?: number }> = ({ x, y, r = 22, k = 1 }) =>
  k <= 0 ? null : (
    <g opacity={clamp01(k)}>
      <Glow x={x} y={y} r={r * 3} color={CURRENT} o={0.8} />
      <circle cx={x} cy={y} r={r} fill="#fff6c0" stroke={CURRENT} strokeWidth={6} />
    </g>
  );

/** where the pole's pieces sit, from its foot (x, y) and height `h` */
export function poleGeo(x: number, y: number, h: number) {
  const top = y - h;
  return {
    top, arm: top + 50,
    wires: [[x - 150, top + 30], [x, top - 10], [x + 150, top + 30]] as [number, number][],
    can: { x: x + 34, y: top + 220, w: 110, h: 160 },
    tap: [x + 89, top + 210] as [number, number],          // the can's high-voltage bushing
    out: [x + 140, top + 300] as [number, number],          // where the house's drop wire leaves the can
  };
}

/** A wooden distribution pole: grain, a crossarm with insulators and three top wires running off both sides, the can on
 * its bracket with the lead from the top wire into it, and the guy wire. `live` 0..1 lights the top wires, `hum` 0..1
 * the can. (x, y) is the foot. */
export const PowerPole: React.FC<{ x: number; y: number; h: number; t: number; live?: number; hum?: number; reach?: number }> = ({ x, y, h, t, live = 0, hum = 0, reach = 900 }) => {
  const g = poleGeo(x, y, h);
  return (
    <g>
      <Limb a={[x, y + 20]} b={[x, g.top]} w={38} color="#8a6440" />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={x - 8 + (i % 3) * 8} y1={g.top + 40 + i * (h / 7)} x2={x - 8 + (i % 3) * 8} y2={g.top + 90 + i * (h / 7)} stroke="#6a4a2e" strokeWidth={3} />)}
      <Block x={x - 170} y={g.arm} w={340} h={28} fill="#8a6440" shadow="bottom" sw={5} />
      {g.wires.map(([wx, wy], i) => (
        <g key={i}>
          <Wire a={[wx - reach, wy + 40]} b={[wx, wy]} sag={50} w={6} glow={live} t={t} />
          <Wire a={[wx, wy]} b={[wx + reach, wy + 40]} sag={50} w={6} glow={live} t={t} />
          <Block x={wx - 14} y={wy} w={28} h={i === 1 ? 50 : g.arm - wy} fill="#8fc7a8" r={8} shadow={false} sw={4} />
          {[0, 1, 2].map((j) => <ellipse key={j} cx={wx} cy={wy + 12 + j * 12} rx={22} ry={6} fill="#a7d8bd" stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      {/* the can's bracket, the lead from the top wire into its bushing */}
      <Block x={x + 16} y={g.can.y + 30} w={24} h={80} fill="#5a6070" shadow={false} sw={4} />
      <path d={`M${g.wires[2]![0]},${g.wires[2]![1] + 10} Q${g.tap[0] + 40},${g.tap[1] - 120} ${g.tap[0]},${g.tap[1]}`} fill="none" stroke={live > 0 ? CURRENT : "#2b2b33"} strokeWidth={6} />
      <Block x={g.tap[0] - 10} y={g.tap[1]} w={20} h={18} fill="#c8cfd8" r={4} shadow={false} sw={3} />
      {hum > 0 ? <Glow x={g.can.x + g.can.w / 2} y={g.can.y + g.can.h / 2} r={140} color={CURRENT} o={0.35 * clamp01(hum) * (0.8 + 0.2 * Math.sin(t / 2))} /> : null}
      <rect x={g.can.x} y={g.can.y} width={g.can.w} height={g.can.h} rx={22} fill="#9aa5b4" stroke={INK} strokeWidth={STROKE} />
      <rect x={g.can.x + g.can.w * 0.66} y={g.can.y + 8} width={g.can.w * 0.24} height={g.can.h - 16} rx={10} fill={shade("#9aa5b4", -0.2)} />
      {Array.from({ length: 4 }, (_, i) => <line key={i} x1={g.can.x + 10} x2={g.can.x + g.can.w - 10} y1={g.can.y + 30 + i * 34} y2={g.can.y + 30 + i * 34} stroke={shade("#9aa5b4", -0.25)} strokeWidth={3} />)}
      <ellipse cx={g.can.x + g.can.w / 2} cy={g.can.y + 6} rx={g.can.w / 2} ry={14} fill="#b4bdc9" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/**
 * The pole's can cut open, drawn big (screen size): its iron core as a square ring, the big coil of many thin turns on
 * its left leg and the small coil of few thick turns on its right leg, a clear gap between them; the oil around them.
 *   primary   0..1 current running round the big coil, `secondary` 0..1 round the small one (driven, not connected)
 *   magnet    0..1 the iron lit blue, with rings throbbing out of it in step with `t`; `reach` 0..1 how far they spread
 *   (x, y) the core's centre, `s` its size
 */
export const TransformerCut: React.FC<{ x: number; y: number; s: number; t: number; primary?: number; secondary?: number; magnet?: number; reach?: number; gap?: number; shell?: boolean }> = ({
  x, y, s, t, primary = 0, secondary = 0, magnet = 0, reach = 1, gap = 0, shell = false,
}) => {
  const W = s, H = s * 1.15, leg = s * 0.2;
  const L = x - W / 2, T = y - H / 2;
  const coil = (cx: number, turns: number, thick: number, k: number, key: string, fast: number) => (
    <g key={key}>
      {Array.from({ length: turns }, (_, i) => {
        const yy = T + leg + 20 + i * ((H - 2 * leg - 40) / (turns - 1));
        const on = k > 0 && ((i / turns + t * fast * 0.03) % 1) < 0.5;
        return (
          <g key={i}>
            <ellipse cx={cx} cy={yy} rx={leg * 0.95} ry={thick * 0.9} fill="none" stroke={INK} strokeWidth={thick + 5} />
            <ellipse cx={cx} cy={yy} rx={leg * 0.95} ry={thick * 0.9} fill="none" stroke={on ? shade(COPPER, 0.35) : COPPER} strokeWidth={thick} />
            {on ? <ellipse cx={cx} cy={yy} rx={leg * 0.95} ry={thick * 0.9} fill="none" stroke={CURRENT} strokeWidth={thick * 0.45} opacity={clamp01(k)} /> : null}
          </g>
        );
      })}
    </g>
  );
  const throb = 0.5 + 0.5 * Math.sin(t / 3);
  return (
    <g>
      {shell ? (
        <g>
          {/* the steel can itself, cut open: its body with ribs, the lid and the two bushings on top */}
          <rect x={L - s * 0.36} y={T - s * 0.4} width={W + s * 0.72} height={H + s * 0.78} rx={s * 0.16} fill="#9aa5b4" stroke={INK} strokeWidth={STROKE} />
          <rect x={L + W + s * 0.1} y={T - s * 0.34} width={s * 0.16} height={H + s * 0.66} rx={s * 0.06} fill={shade("#9aa5b4", -0.18)} />
          <ellipse cx={x} cy={T - s * 0.4} rx={W / 2 + s * 0.36} ry={s * 0.07} fill="#b4bdc9" stroke={INK} strokeWidth={STROKE} />
          {[L + s * 0.1, L + W - s * 0.1].map((bx, i) => (
            <g key={i}>
              {[0, 1, 2].map((j) => <ellipse key={j} cx={bx} cy={T - s * 0.44 - j * s * 0.05} rx={s * (0.06 - j * 0.008)} ry={s * 0.018} fill="#8fc7a8" stroke={INK} strokeWidth={3} />)}
            </g>
          ))}
        </g>
      ) : null}
      {/* the can's wall and its oil */}
      <rect x={L - s * 0.25} y={T - s * 0.22} width={W + s * 0.5} height={H + s * 0.4} rx={s * 0.12} fill={shell ? "#3a3220" : "#c6a85a"} opacity={shell ? 1 : 0.35} stroke={INK} strokeWidth={STROKE} />
      {shell ? Array.from({ length: 6 }, (_, i) => <circle key={i} cx={L - s * 0.1 + ((i * 137) % (W + s * 0.2))} cy={T + H + s * 0.1 - ((t * 1.5 + i * 60) % (H + s * 0.25))} r={5 + (i % 3) * 2} fill="#c6a85a" opacity={0.35} />) : null}
      <rect x={L - s * 0.25} y={T - s * 0.22} width={W + s * 0.5} height={H + s * 0.4} rx={s * 0.12} fill="none" stroke="#8a95a6" strokeWidth={STROKE * 3} opacity={0.8} />
      {/* the iron core: a square ring of stacked sheets */}
      <path d={`M${L},${T} h${W} v${H} h${-W} Z M${L + leg},${T + leg} v${H - 2 * leg} h${W - 2 * leg} v${-(H - 2 * leg)} Z`} fill={magnet > 0 ? shade("#6e7a8c", 0.25 * magnet * throb) : "#6e7a8c"} fillRule="evenodd" stroke={INK} strokeWidth={STROKE} />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={L + 6 + i * 6} y={T + 6 + i * 6} width={W - 12 - i * 12} height={H - 12 - i * 12} fill="none" stroke={shade("#6e7a8c", -0.2)} strokeWidth={2} />)}
      {magnet > 0 ? (
        <g opacity={clamp01(magnet)}>
          <path d={`M${L + leg / 2},${T + leg / 2} h${W - leg} v${H - leg} h${-(W - leg)} Z`} fill="none" stroke={MAGNET} strokeWidth={leg * 0.5} opacity={0.35 + 0.4 * throb} />
          {[0, 1, 2].map((i) => {
            const p = ((t / 24 + i / 3) % 1) * clamp01(reach);
            return <rect key={i} x={L - p * s * 0.18} y={T - p * s * 0.18} width={W + p * s * 0.36} height={H + p * s * 0.36} rx={20 + p * 40} fill="none" stroke={MAGNET} strokeWidth={6} opacity={(1 - p) * 0.8} />;
          })}
        </g>
      ) : null}
      {coil(L + leg / 2, 14, 9, primary, "p", 2.4)}
      {coil(L + W - leg / 2, 6, 20, secondary, "s", 1.2)}
      {/* the gap between the coils: nothing joins them */}
      {gap > 0 ? <rect x={L + leg * 1.6} y={T + leg + 10} width={W - leg * 3.2} height={H - 2 * leg - 20} rx={16} fill="#11152a" opacity={0.28 * gap} /> : null}
      {/* the leads: in at the top left, out at the right */}
      <Limb a={[L + leg / 2, T + leg + 14]} b={[L + leg / 2, T - s * 0.35]} w={10} color={primary > 0 ? CURRENT : "#2b2b33"} />
      <Limb a={[L + W - leg / 2, T + leg + 14]} b={[L + W + s * 0.4, T - s * 0.05]} w={18} color={secondary > 0 ? CURRENT : "#2b2b33"} />
    </g>
  );
};

/** An electric meter on the siding: glass dome, a spinning disc (`spin` 0..1 speed, `t`), its base */
export const Meter: React.FC<{ x: number; y: number; r?: number; t: number; spin?: number }> = ({ x, y, r = 60, t, spin = 0 }) => (
  <g>
    <Block x={x - r * 0.9} y={y - r * 0.4} w={r * 1.8} h={r * 2.1} fill="#9aa5b4" r={10} shadow="right" sw={5} />
    <circle cx={x} cy={y} r={r} fill="#dfe9f2" stroke={INK} strokeWidth={STROKE} opacity={0.95} />
    <ellipse cx={x} cy={y + r * 0.35} rx={r * 0.6} ry={r * 0.14} fill="#5a6070" stroke={INK} strokeWidth={3} />
    <rect x={x - 6 + r * 0.45 * Math.sin(t * 0.3 * spin)} y={y + r * 0.27} width={12} height={16} fill="#e23b34" />
    {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={x - r * 0.45 + i * r * 0.3} cy={y - r * 0.25} r={r * 0.12} fill="#ffffff" stroke={INK} strokeWidth={2.5} />)}
    <path d={`M${x - r * 0.6},${y - r * 0.6} Q${x - r * 0.2},${y - r * 0.95} ${x + r * 0.3},${y - r * 0.75}`} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.7} />
  </g>
);

/** A breaker panel, door open: two hot bus bars down the middle, rows of breakers on both, cables leaving the top;
 * `live` 0..1 lights the bars, `fan` 0..1 how many circuits carry current (left to right), `door` 0..1 shut */
export const BreakerPanel: React.FC<{ x: number; y: number; w?: number; h?: number; t: number; live?: number; fan?: number; door?: number }> = ({ x, y, w = 200, h = 320, t, live = 0, fan = 0, door = 0 }) => {
  const rows = 6;
  const cables = 5;
  return (
    <g>
      {Array.from({ length: cables }, (_, i) => {
        const cx = x + 30 + i * ((w - 60) / (cables - 1));
        const on = fan * cables > i + 0.01;
        return <path key={i} d={`M${cx},${y} L${cx},${y - 140 - (i % 2) * 40}`} stroke={on ? CURRENT : "#e8e2d2"} strokeWidth={12} strokeLinecap="round" opacity={on ? 0.95 : 0.85} />;
      })}
      <Block x={x} y={y} w={w} h={h} fill="#8a95a6" r={8} shadow="right" sw={STROKE} />
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={6} fill="#3b4254" stroke={INK} strokeWidth={4} />
      {[0.42, 0.58].map((u, i) => <rect key={i} x={x + w * u - 7} y={y + 30} width={14} height={h - 60} fill={live > 0 ? shade(CURRENT, -0.1 + 0.1 * Math.sin(t / 3)) : "#b0b8c4"} stroke={INK} strokeWidth={3} />)}
      {Array.from({ length: rows }, (_, r) => [0, 1].map((side) => {
        const bx = side ? x + w * 0.6 : x + w * 0.12, by = y + 36 + r * ((h - 72) / rows);
        const on = fan * rows > r + 0.01;
        return (
          <g key={`${r}${side}`}>
            <rect x={bx} y={by} width={w * 0.28} height={(h - 72) / rows - 8} rx={4} fill="#1f2433" stroke={INK} strokeWidth={3} />
            <rect x={bx + (side ? 6 : w * 0.28 - 26)} y={by + 6} width={20} height={(h - 72) / rows - 20} rx={3} fill={on ? CURRENT : "#d8dde6"} />
          </g>
        );
      }))}
      {door > 0 ? <rect x={x} y={y} width={w * clamp01(door)} height={h} rx={8} fill="#a3adbc" stroke={INK} strokeWidth={STROKE} /> : null}
    </g>
  );
};

/** A wall switch box cut open: the toggle (`on` 0..1 up), the contact inside swinging shut, a spark when it closes */
export const WallSwitch: React.FC<{ x: number; y: number; s?: number; on?: number; cut?: boolean }> = ({ x, y, s = 1, on = 0, cut = false }) => {
  const k = clamp01(on);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-46} y={-74} width={92} height={148} rx={10} fill="#f6f3ec" stroke={INK} strokeWidth={STROKE} />
      <rect x={-14} y={-30} width={28} height={60} rx={6} fill="#e9e4d8" stroke={INK} strokeWidth={4} />
      <rect x={-10} y={-26 + (1 - k) * 28} width={20} height={24} rx={5} fill="#ffffff" stroke={INK} strokeWidth={4} />
      {cut ? (
        <g transform="translate(110 0)">
          <rect x={-50} y={-70} width={100} height={140} rx={8} fill="#3b4254" stroke={INK} strokeWidth={4} />
          <circle cx={-26} cy={30} r={9} fill="#c8a24a" stroke={INK} strokeWidth={3} />
          <circle cx={26} cy={30} r={9} fill="#c8a24a" stroke={INK} strokeWidth={3} />
          <line x1={-26} y1={30} x2={-26 + 52 * Math.cos((-0.9 + 0.9 * k) * 1)} y2={30 + 52 * Math.sin((-0.9 + 0.9 * k) * 1)} stroke="#c8a24a" strokeWidth={10} strokeLinecap="round" />
          {k > 0.92 ? <Glow x={26} y={30} r={40} color={CURRENT} o={0.9} /> : null}
        </g>
      ) : null}
    </g>
  );
};

/** A ceiling lamp hanging from the ceiling at (x, y): its canopy, cord, shade and bulb; `on` 0..1 lights the room */
export const CeilingLamp: React.FC<{ x: number; y: number; on?: number; drop?: number; r?: number }> = ({ x, y, on = 0, drop = 90, r = 420 }) => (
  <g>
    {on > 0 ? <Glow x={x} y={y + drop + 60} r={r} color="#ffe2a0" o={0.6 * clamp01(on)} /> : null}
    <Block x={x - 34} y={y} w={68} h={18} fill="#d8dde6" r={6} shadow={false} sw={4} />
    <line x1={x} y1={y + 18} x2={x} y2={y + drop} stroke={INK} strokeWidth={6} />
    <path d={`M${x - 90},${y + drop + 70} L${x - 40},${y + drop} L${x + 40},${y + drop} L${x + 90},${y + drop + 70} Z`} fill="#e8c27a" stroke={INK} strokeWidth={STROKE} />
    <Ball x={x} y={y + drop + 80} r={30} fill={on > 0.5 ? "#fff6c0" : "#d8dde6"} shadow={false} sw={4} />
  </g>
);

/**
 * A copper wire cut open lengthwise, drawn big: the plastic jacket peeled back, the copper core full of electrons
 * (round dots) on a grid. Each dot rocks a little about its own spot (`amp` px, with `t`); `wave` 0..1 is where the push's
 * front is along the wire (a bright band, `waveK` its strength); `ring` the index of one dot ringed, `pin` 0..1 a pin on
 * its spot. (x, y) the left end of the wire's centre line, `w` its length, `h` the copper's height.
 */
export const WireCut: React.FC<{ x: number; y: number; w: number; h: number; t: number; amp?: number; wave?: number; waveK?: number; ring?: number; pin?: number; lit?: number; seed?: string; look?: "plain" | "cable"; tails?: [number, number]; minus?: boolean }> = ({
  x, y, w, h, t, amp = 0, wave = -1, waveK = 0, ring = -1, pin = 0, lit = 0, seed = "wire", look = "plain", tails = [400, 400], minus = false,
}) => {
  const r = rng(seed);
  const cols = 16, rows = 4;
  const dots = Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, rr = Math.floor(i / cols);
    return { x: x + 40 + (c + 0.5 * (rr % 2)) * ((w - 80) / cols), y: y - h / 2 + 22 + rr * ((h - 44) / (rows - 1)), ph: r() * 6.28 };
  });
  const wx = x + clamp01(wave) * w;
  const cable = look === "cable";
  const sh = h / 2 + 56;   // the house cable's sheath, half its height
  return (
    <g>
      {cable ? (
        <g>
          {/* inside the cut sheath: the white neutral above, the bare ground below, the hot's black insulation */}
          <rect x={x - 40} y={y - sh} width={w + 80} height={sh * 2} fill="#2a2420" stroke={INK} strokeWidth={4} />
          <rect x={x - 40 - tails[0]} y={y - h / 2 - 52} width={w + 80 + tails[0] + tails[1]} height={24} rx={12} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
          <rect x={x - 40 - tails[0]} y={y + h / 2 + 32} width={w + 80 + tails[0] + tails[1]} height={14} rx={7} fill={COPPER} stroke={INK} strokeWidth={3} />
          {Array.from({ length: Math.max(0, Math.floor((w + 80) / 34)) }, (_, i) => <line key={i} x1={x - 30 + i * 34} y1={y + h / 2 + 34} x2={x - 20 + i * 34} y2={y + h / 2 + 44} stroke={shade(COPPER, -0.3)} strokeWidth={3} />)}
          <rect x={x - 30 - tails[0]} y={y - h / 2 - 24} width={w + 60 + tails[0] + tails[1]} height={h + 48} rx={(h + 48) / 2} fill="#2b2b33" stroke={INK} strokeWidth={STROKE} />
          <rect x={x - 30} y={y - h / 2 - 24} width={w + 60} height={10} rx={5} fill="#55555f" opacity={0.8} />
        </g>
      ) : (
        <rect x={x - 30} y={y - h / 2 - 34} width={w + 60} height={h + 68} rx={(h + 68) / 2} fill="#3a6fd8" stroke={INK} strokeWidth={STROKE} />
      )}
      <rect x={x} y={y - h / 2} width={w} height={h} rx={h / 2} fill={lit > 0 ? shade(COPPER, 0.15 * lit) : COPPER} stroke={INK} strokeWidth={STROKE} />
      <rect x={x + 20} y={y - h / 2 + 10} width={w - 40} height={h * 0.18} rx={8} fill="#f2b384" opacity={0.6} />
      {cable ? Array.from({ length: Math.max(0, Math.floor((w - h) / 30)) }, (_, i) => (
        <line key={i} x1={x + h / 2 + i * 30} y1={y - h / 2 + 8} x2={x + h / 2 + i * 30 + 26} y2={y + h / 2 - 8} stroke={shade(COPPER, -0.18)} strokeWidth={4} opacity={0.55} />
      )) : null}
      {waveK > 0 && wave >= 0 ? (
        <g opacity={clamp01(waveK)}>
          <rect x={Math.max(x, wx - 160)} y={y - h / 2 - 6} width={Math.min(160, wx - x)} height={h + 12} fill={CURRENT} opacity={0.35} />
          <rect x={wx - 14} y={y - h / 2 - 20} width={28} height={h + 40} rx={14} fill="#fff6c0" stroke={CURRENT} strokeWidth={6} />
        </g>
      ) : null}
      {dots.map((d, i) => {
        const dx = amp * Math.sin(t / 2.2 + d.ph);
        return minus ? (
          <g key={i}>
            <circle cx={d.x + dx} cy={d.y} r={15} fill={CURRENT} stroke={INK} strokeWidth={3} />
            <line x1={d.x + dx - 7} y1={d.y} x2={d.x + dx + 7} y2={d.y} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        ) : <circle key={i} cx={d.x + dx} cy={d.y} r={13} fill={CURRENT} stroke={INK} strokeWidth={3} />;
      })}
      {cable ? (
        <g>
          {/* the white sheath, cut back at both ends of the window (ragged edge) */}
          {[0, 1].map((side) => {
            const ex = side ? x + w + 40 : x - 40, len = side ? tails[1] : tails[0];
            if (len <= 0) return null;
            const jag = Array.from({ length: 9 }, (_, j) => `${ex + (side ? 1 : -1) * (j % 2 ? 10 : 0)},${y - sh + (j * sh * 2) / 8}`).join(" ");
            const far = side ? ex + len : ex - len;
            return (
              <g key={side}>
                <polygon points={`${far},${y - sh} ${jag} ${far},${y + sh}`} fill="#efe6cf" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
                <rect x={Math.min(ex, far) + 6} y={y - sh + 10} width={Math.max(0, len - 20)} height={12} rx={6} fill="#ffffff" opacity={0.6} />
              </g>
            );
          })}
        </g>
      ) : null}
      {ring >= 0 && ring < dots.length ? (() => {
        const d = dots[ring]!;
        const dx = amp * Math.sin(t / 2.2 + d.ph);
        return (
          <g>
            <circle cx={d.x + dx} cy={d.y} r={30} fill="none" stroke="#ffffff" strokeWidth={8} />
            {pin > 0 ? (
              <g opacity={clamp01(pin)}>
                <line x1={d.x} y1={d.y + h / 2 + 40} x2={d.x} y2={d.y + 30} stroke="#e23b34" strokeWidth={6} strokeDasharray="10 8" />
                <path d={`M${d.x},${d.y + h / 2 + 110} l-26,-46 a30,30 0 1,1 52,0 Z`} fill="#e23b34" stroke={INK} strokeWidth={5} />
              </g>
            ) : null}
          </g>
        );
      })() : null}
    </g>
  );
};

/** the frame position of a WireCut dot (for rings and arrows drawn outside it) */
export function wireDot(x: number, y: number, w: number, h: number, i: number): [number, number] {
  const cols = 16, rows = 4;
  const c = i % cols, rr = Math.floor(i / cols);
  return [x + 40 + (c + 0.5 * (rr % 2)) * ((w - 80) / cols), y - h / 2 + 22 + rr * ((h - 44) / (rows - 1))];
}
