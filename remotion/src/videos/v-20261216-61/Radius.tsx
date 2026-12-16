// "चाँद, बीच से किनारे तक ही, पूरे {fact1} है।" The camera follows the Moon as it slides fully in beside India and glows on
// "चाँद", a pin drops on its centre on "बीच", a yellow ruler draws out to its rim toward India on "किनारे", the radius board
// drops and counts up on "पूरे", the ruler sweeps once round like a clock hand lighting the rim while the figure is said, and lands
// back pointing at India, flashing, on "है".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, countText, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Starfield } from "../../flat/space";
import { useAt } from "../../flat/map";
import { Board, F, GOLD, HALF, IndiaView, MoonAt, OnMap, Pin, SAFFRON, SIDE, SKY, STATES, figOf, lerpFrame, lerpLL, useRulerPx, type LL, camSecs, secPan } from "./props";

/** The radius ruler as a clock hand from the Moon's centre `c`: it draws out to the rim toward India (angle 180°) as `k` goes
 * 0 -> 1, then sweeps once round as `sweep` goes 0 -> 1, the rim lighting gold behind it: the same distance every way round. */
const SweepRuler: React.FC<{ c: LL; pct: number; k: number; sweep: number; glow?: number }> = ({ c, pct, k, sweep, glow = 0 }) => {
  const proj = useAt();
  const px = useRulerPx();
  const xy = proj(c);
  if (!xy || k <= 0) return null;
  const r = (px * pct) / 100, a = Math.PI * (1 + 2 * sweep), len = r * Math.min(1, k);
  const ex = xy[0] + Math.cos(a) * len, ey = xy[1] + Math.sin(a) * len;
  const lit = sweep > 0 ? (() => {
    const a0 = Math.PI, a1 = a, large = a1 - a0 > Math.PI ? 1 : 0;
    const sx = xy[0] + Math.cos(a0) * r, sy = xy[1] + Math.sin(a0) * r, tx = xy[0] + Math.cos(a1) * r, ty = xy[1] + Math.sin(a1) * r;
    return sweep >= 0.999 ? <circle cx={xy[0]} cy={xy[1]} r={r} fill="none" stroke={GOLD} strokeWidth={14 + 6 * glow} />
      : <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${tx} ${ty}`} fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" />;
  })() : null;
  return (
    <g data-probe="skip">
      {lit}
      <line x1={xy[0] + 5} y1={xy[1] + 7} x2={ex + 5} y2={ey + 7} stroke={INK} strokeWidth={22} strokeLinecap="round" opacity={0.3} />
      <line x1={xy[0]} y1={xy[1]} x2={ex} y2={ey} stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <line x1={xy[0]} y1={xy[1]} x2={ex} y2={ey} stroke={GOLD} strokeWidth={11 + 5 * glow} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => (i + 1) / 10).filter((f) => f * r <= len).map((f, i) => (
        <circle key={i} cx={xy[0] + Math.cos(a) * r * f} cy={xy[1] + Math.sin(a) * r * f} r={7} fill={INK} />
      ))}
      <circle cx={ex} cy={ey} r={16 + 8 * glow} fill={GOLD} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** A ring that pops and spreads on the Moon's left rim, where the ruler ends. */
const RimRing: React.FC<{ c: LL; pct: number; k: number }> = ({ c, pct, k }) => {
  const proj = useAt();
  const px = useRulerPx();
  const xy = proj(c);
  if (!xy || k <= 0) return null;
  const x = xy[0] - (px * pct) / 100;
  return <g data-probe="skip" opacity={1 - 0.6 * k}><circle cx={x} cy={xy[1]} r={20 + 50 * k} fill="none" stroke="#ffd84a" strokeWidth={9} /></g>;
};

const Radius: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), pct = fig.pct ?? 0, r = fig.r ?? "";
  const ch = m.at("chaand", 2), be = m.at("beech", 12), ki = m.at("kinare", 22), tk = m.at("tak", 28), hi = m.at("hi", 32), po = m.at("poore", 36), hai = m.at("hai", 60);
  const slide = m.lerp([ch, ch + 22], [0, 1]);
  const c = lerpLL(HALF, SIDE, slide);
  // the camera starts where the hook left it and eases over ~1.5 s to the Moon with India's east still on the left
  const frame = lerpFrame(lerpFrame(F.hook, F.wide, 0.2), lerpFrame(F.wide, F.moon, 0.72), m.lerp([ch - 6, ch + 40], [0, 1]));
  const sweep = m.lerp([po + 26, hai - 8], [0, 1]);
  return (
    <Stage p={p} bg={SKY} vignette={0.35}>
      <Starfield w={1080} h={1920} t={m.t} n={110} k={0.8} />
      <View zoom={1.02 + m.wave(70, 0.012) + 0.1 * m.lerp([be, be + 24], [0, 1]) - 0.08 * m.lerp([hai, hai + 18], [0, 1])} cx={0.4 * secPan(m, camSecs(p.beat.params, 30)) + m.lerp([be, be + 24], [540, 600])}>
        <IndiaView frame={frame} t={m.t}>
          <MoonAt ll={c} pct={pct} t={m.t} glow={m.pulse(ch + 4, 16) + m.pulse(tk + 2, 14) + m.pulse(hai + 2, 12)} hit={ch} />
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25} />
          <SweepRuler c={SIDE} pct={pct} k={m.lerp([ki, ki + 18], [0, 1])} sweep={sweep} glow={m.pulse(hai + 2, 12)} />
          <RimRing c={SIDE} pct={pct} k={m.lerp([hi, hi + 16], [0, 1])} />
          <RimRing c={SIDE} pct={pct} k={m.lerp([hai - 6, hai + 12], [0, 1])} />
          <OnMap at={SIDE}>{(x, y) => <Pin x={x} y={y} k={m.pop(be, 10)} hit={m.pulse(be + 8, 8)} />}</OnMap>
        </IndiaView>
      </View>
      <Board x={520} y={330} w={620} k={m.pop(po, 12)} label="चाँद · बीच से किनारा" value={m.t >= po + 22 ? r : countText(r, m.lerp([po + 2, po + 22], [0, 1]))} bg="#3a4a7a" pulse={m.pulse(hai + 2, 10)} hit={hai} />
    </Stage>
  );
};

export default Radius;
