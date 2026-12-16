// "दूसरा आधा जोड़िए, और चाँद कन्याकुमारी से भी आगे, समुद्र में निकल जाता है। यानी चाँद, भारत की पूरी लंबाई से भी बड़ा।" A second
// half-Moon bar lifts off the Moon on "दूसरा", lands end to end with the first on "जोड़िए" and runs south, the camera follows it
// to Kanyakumari's pin on "कन्याकुमारी", its end pushes over the sea with ripples on "समुद्र", the camera pulls back on "यानी", the
// whole Moon glides over India at true scale (its top at Kashmir) on "पूरी", a gold rim draws round it with the two bars as its
// diameter, and a बड़ा stamp slams on its southern rim on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { StateUnion } from "../../flat/india";
import { Stamp } from "../../flat/life";
import { Starfield } from "../../flat/space";
import { F, HalfBar, IndiaView, KANYA, KASHMIR, MoonAt, OnMap, Pin, Ruler, SAFFRON, SIDE, SKY, STATES, Tag, figOf, lerpFrame, lerpLL, camSecs, secPan, GOLD, useRulerPx, type LL } from "./props";

const Ripple: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (k <= 0 || k >= 1 ? null : (
  <g data-probe="skip" opacity={1 - k}>
    <circle cx={x} cy={y} r={30 + 130 * k} fill="none" stroke="#e9f8ff" strokeWidth={8} />
    <circle cx={x} cy={y} r={10 + 80 * k} fill="none" stroke="#e9f8ff" strokeWidth={5} />
  </g>
));

/** A gold rim drawn round the Moon laid over India (centre `c`), so its whole size reads against the map. */
const MoonRim: React.FC<{ c: LL; pct: number; k: number; glow: number }> = ({ c, pct, k, glow }) => {
  const proj = useAt();
  const px = useRulerPx();
  const xy = proj(c);
  if (!xy || k <= 0) return null;
  const r = (px * pct) / 100, C = 2 * Math.PI * r;
  return (
    <g data-probe="skip">
      <circle cx={xy[0]} cy={xy[1]} r={r} fill="none" stroke={INK} strokeWidth={20} strokeDasharray={`${C * Math.min(1, k)} ${C}`} transform={`rotate(-90 ${xy[0]} ${xy[1]})`} />
      <circle cx={xy[0]} cy={xy[1]} r={r} fill="none" stroke={GOLD} strokeWidth={11 + 6 * glow} strokeDasharray={`${C * Math.min(1, k)} ${C}`} transform={`rotate(-90 ${xy[0]} ${xy[1]})`} />
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = figOf(p.beat.params).pct ?? 0, q = pct / 100;
  const ds = m.at("doosra", 2), jo = m.at("jodiye", 12), kk = m.at("kanya", 30), sa = m.at("samudra", 46), ya = m.at("yaani", 66), po = m.at("poori", 80), bd = m.at("bada", 96);
  const run = m.lerp([jo, sa + 6], [0, 1]);
  const land = m.lerp([po, po + 22], [0, 1]);
  // from where the half beat left it, the camera follows the second bar south to Kanyakumari, then on "यानी" pulls back slowly
  const frame = lerpFrame(lerpFrame(lerpFrame(F.wide, F.india, 0.5), F.tip, m.lerp([jo, kk + 22], [0, 1])), F.wide, m.lerp([ya - 4, ya + 40], [0, 1]));
  const bars = 1 - 0.45 * m.lerp([po + 10, po + 22], [0, 1]);
  const mc = lerpLL(KASHMIR, KANYA, q);
  return (
    <Stage p={p} bg={SKY} vignette={0.35}>
      <Starfield w={1080} h={1920} t={m.t} n={90} k={0.6} />
      <View cx={540 + secPan(m, camSecs(p.beat.params, 30))} zoom={1.02 + m.wave(70, 0.012) + 0.05 * m.pulse(bd + 2, 8)}>
        <IndiaView frame={frame} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25} />
          <Ruler a={KASHMIR} b={KANYA} k={1} color="#ffffff" />
          <g opacity={bars}>
            <HalfBar from={0} len={q} k={1} />
            <HalfBar from={q} len={q} k={m.t < jo ? m.lerp([ds, ds + 8], [0, 0.15]) : Math.max(0.15, run)} glow={m.pulse(sa + 2, 12)} />
          </g>
          <OnMap at={KANYA}>{(x, y) => <><Pin x={x} y={y} k={1} hit={m.pulse(kk + 4, 10)} /><Tag x={x - 230} y={y - 30} k={m.pop(kk, 10)} text="कन्याकुमारी" /></>}</OnMap>
          <OnMap at={lerpLL(KASHMIR, KANYA, 2 * q)}>{(x, y) => <Ripple x={x} y={y} k={m.lerp([sa, sa + 30], [0, 1])} />}</OnMap>
          <g opacity={m.lerp([ya, po], [0.35, 1])}><MoonAt ll={lerpLL(SIDE, mc, land)} pct={pct} t={m.t} k={1 - 0.5 * land} glow={m.pulse(bd + 2, 14)} /></g>
          <MoonRim c={mc} pct={pct} k={m.lerp([po + 20, po + 40], [0, 1])} glow={m.pulse(bd + 2, 12)} />
          <OnMap at={lerpLL(KASHMIR, KANYA, 2 * q)}>{(x, y) => <Stamp x={x + 170} y={y - 20} text="बड़ा" size={92} k={m.pop(bd - 2, 10)} rot={-10} />}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};

export default Payoff;
