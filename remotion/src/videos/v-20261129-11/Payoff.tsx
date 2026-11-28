// "In {fact3}, Austria-Hungary broke apart next door, Austria lost its coast on the Adriatic, and the second lock closed."
// Austria-Hungary paints in as one empire down to the Adriatic with a year sign; it cracks into its pieces;
// Liechtenstein glows next door; the coast lights up and slides away from Austria; ADRIATIC writes on; the second
// ring's padlock snaps shut round Liechtenstein.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, type Fill } from "../../flat/map";
import { CoastGlow, LIECHT, LockRing, Map, On, Signpost, Waves, mix, type LL } from "./props";
import { RING2 } from "./Alps";

const EMPIRE = ["Austria", "Hungary", "Czechia", "Slovakia", "Slovenia", "Croatia", "Bosnia and Herz."];
const TONES: Record<string, string> = { Austria: "#ed2939", Hungary: "#477050", Czechia: "#7a8ac0", Slovakia: "#8fb0c8", Slovenia: "#c8b890", Croatia: "#d8a0a0", "Bosnia and Herz.": "#e0c070" };
const COAST: LL[] = [[13.6, 45.75], [13.75, 45.3], [14.3, 45.1], [14.9, 44.6], [15.6, 43.9], [16.4, 43.5], [17.4, 43.0], [18.5, 42.45]];
const EMP: { center: LL; scale: number } = { center: [15.5, 46.3], scale: 3600 };
const CLOSE: { center: LL; scale: number } = { center: [14.0, 45.6], scale: 4600 };
const BACK: { center: LL; scale: number } = { center: [11.8, 46.8], scale: 3300 };

type Params = { fig?: { year?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const em = m.at("empire", 10), ah = m.at("austriahungary", 24), ap = m.at("apart", 44), ne = m.at("next", 58), co = m.at("coast", 88), ad = m.at("adriatic", 104), cl = m.at("closed", 140);
  const a = mix(EMP, CLOSE, m.lerp([co - 6, ad + 6], [0, 1]));
  const f = mix(a, BACK, m.lerp([cl - 10, cl + 18], [0, 1]));
  const one = 1 - m.lerp([ap, ap + 16], [0, 1]);
  const colors: Record<string, Fill> = { Liechtenstein: { fill: "#ce1126", k: 1, flag: "Liechtenstein", trace: 1, lift: 0.2 + 0.4 * m.pulse(ne + 6, 12) } };
  EMPIRE.forEach((n, i) => {
    colors[n] = one > 0.02
      ? { fill: "#d9b44a", k: m.lerp([2, em + 6], [0, 1]), paint: m.lerp([2, em + 8], [0, 1]), from: [16.4, 47.5] }
      : { fill: TONES[n]!, k: 0.85, flag: n === "Hungary" || n === "Austria" ? n : undefined, lift: 0.25 * m.pulse(ap + 16 + i * 2, 8) };
  });
  const slide = m.lerp([co + 6, co + 30], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map center={f.center} scale={f.scale} colors={colors}>
          <g transform={`translate(${60 * slide} ${70 * slide})`}>
            <CoastGlow via={COAST} k={m.lerp([co, co + 12], [0, 1])} t={m.t} />
          </g>
          <On at={[14.2, 43.6]} draw={(x, y) => <Waves x={x} y={y} t={m.t} n={5} gap={70} k={m.lerp([ad, ad + 12], [0.4, 1])} />} />
          <MapLabel at={[16.4, 47.9]} text="AUSTRIA-HUNGARY" size={56} k={one * m.pop(ah, 12)} />
          <MapLabel at={[13.6, 47.95]} text="AUSTRIA" size={56} k={(1 - one) * m.pop(ap + 6, 12)} />
          <MapLabel at={[14.6, 43.2]} text="ADRIATIC" size={58} k={m.pop(ad, 12)} type={m.lerp([ad, ad + 14], [0, 1])} />
          <On at={[11.6, 44.3]} draw={(x, y) => <Signpost x={x} y={y} w={290} text={fig.year ?? ""} size={62} k={m.pop(4, 11) * (1 - m.lerp([cl - 10, cl], [0, 1]))} />} />
          <LockRing c={RING2.c} rx={RING2.rx} ry={RING2.ry} k={m.lerp([cl - 6, cl + 10], [0, 1])} shut={m.lerp([cl + 10, cl + 16], [0, 1])} glow={m.pulse(cl + 16, 12)} color="#ffb703" />
          <On at={LIECHT} draw={() => null} />
        </Map>
      </View>
    </Stage>
  );
};
export default Payoff;
