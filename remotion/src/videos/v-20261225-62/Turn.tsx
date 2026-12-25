// Turn: "सोचिए, भीड़ के लिए तो मशहूर जापान है, टोक्यो की ठुँसी हुई ट्रेनें," The camera swings east to the real Japan on "सोचिए,"
// (India back home in the corner, the crowd scale under the map), Japan traces gold and fills with people jostling on
// its islands on "मशहूर", Japan's pan on the scale glowing; a Tokyo pin drops on "टोक्यो"; then the scale slides away and a
// packed Tokyo commuter train runs in under Japan and brakes, faces pressed to every window, the camera closing on it
// on "ट्रेनें,".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CountryDots } from "../../flat/people";
import { Crowd, GOLD, Hypo, JPN, Map, OnMap, SC, Scale, TOKYO, Tag, Train, lerpFrame, paramsOf, smooth } from "./props";

const WIDE = { center: [122, 13] as [number, number], scale: 820 };
const MED = { center: [137, 24] as [number, number], scale: 1700 };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const so = m.at("sochiye", 10), ma = m.at("mashhoor", 59), to = m.at("tokyo", 99), tr = m.at("trenen", 134);
  // "ठुँसी" comes about 19 frames after "टोक्यो": the train starts its run on it
  const th = to + 14;
  const frame = lerpFrame(WIDE, MED, m.lerp([so, so + 36], [0, 1], smooth));
  const close = m.lerp([tr - 6, tr + 12], [0, 1], smooth);
  const out = m.lerp([to + 8, th + 6], [0, 1], (x) => x * x);
  const run = m.lerp([th - 2, tr + 2], [0, 1], (x) => 1 - (1 - x) * (1 - x) * (1 - x));
  const glow = m.lerp([ma, ma + 10], [0, 1]);
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + 0.1 * close + m.wave(90, 0.008)} cy={960 + 200 * close}>
        <Map frame={frame} colors={{ Japan: { fill: JPN, flag: "Japan", k: 1, trace: m.lerp([ma, ma + 20], [0, 1]), traceColor: GOLD, lift: 0.4 * m.pulse(ma + 4, 16) } }}>
          <CountryDots name="Japan" n={110} k={m.lerp([ma + 2, ma + 26], [0, 1])} color="#2a2440" r={7} t={m.t} seed="turn" />
          <OnMap at={TOKYO}>{(x, y) => (
            <Alive x={x} y={y} k={m.pop(to, 8)} hit={to} idle={0.5} ring="#ffd84a">
              <circle cx={x} cy={y} r={24} fill="#ffd84a" stroke="#1d1a2b" strokeWidth={6} />
              <Tag x={x - 170} y={y + 60} k={1} text={labels.tokyo ?? ""} bg="#ffffff" size={54} />
            </Alive>
          )}</OnMap>
        </Map>
        <Train x={520} y={1190} k={run} t={m.t} s={0.98} squeeze={m.lerp([tr - 8, tr + 4], [0, 1])} />
      </View>
      {out < 1 ? (
        <g transform={`translate(0 ${700 * out})`} opacity={1 - out * out}>
          <Ring x={SC.x + 270} y={SC.y - 320} r={170} k={glow} hit={ma} color={GOLD} width={10} />
          <Scale x={SC.x} y={SC.y} tip={0.12 * Math.sin(m.t / 8)} t={m.t} k={1} s={SC.s} left={labels.india ?? ""} right={labels.japan ?? ""} qk={1} mark={labels.q ?? "?"}
            leftIn={(x, y) => <Crowd x={x} y={y} n={30} k={1} t={m.t} seed={5} size={1.9} />}
            rightIn={(x, y) => <Crowd x={x} y={y} n={30} k={1} t={m.t * (1 + 0.8 * glow)} seed={2} size={1.9} />} />
        </g>
      ) : null}
      <Hypo t={m.t} y={200} />
    </Stage>
  );
};
export default Turn;
