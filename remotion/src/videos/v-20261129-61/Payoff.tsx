// Payoff: "इंदिरा पॉइंट, {fact1} डिग्री नॉर्थ। कन्याकुमारी से भी नीचे, भारत का असली आखिरी छोर!" Indira Point's latitude
// sign stamps on with a low hit on "इंदिरा", its line runs west across the sea on "डिग्री", the camera pulls back on
// "कन्याकुमारी" to show Kanyakumari's line and sign above it, a gap arrow drops between the lines on "भी", the islands
// light gold on "असली" and Indira Point's pin blazes on "छोर!".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Arrow, GN, Lighthouse, INDIRA, INDIRA_LAT, ISLE, IndiaView, Isles, KANYA, KANYA_LAT, LatLine, LatSign, OnMap, Pin, SKY, TN, frame, lerpF, SeaBands } from "./props";

type Params = { fig?: { lat?: string; lat_k?: string } };
const NEAR = frame(93.6, 7.0, 22000, 120);
const WIDE = frame(85.7, 8.0, 2600, 60);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const latI = fig.lat ?? "", latK = fig.lat_k ?? "";
  const ir = m.at("indira", 2), pt = m.at("point", 10), dg = m.at("degree", 22), ka = m.at("kanya", 36), bh = m.at("bhi", 52), as = m.at("asli", 64), ch = m.at("chhor", 78);
  const f = lerpF(NEAR, WIDE, m.lerp([ka - 4, ka + 26], [0, 1]));
  const wide = m.t >= ka + 10;
  const gold = m.lerp([as - 2, as + 10], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01) + 0.03 * m.pulse(ir + 3, 6)}>
        <IndiaView f={f} states={{ "Tamil Nadu": { fill: TN, lift: 0.3 } }}>
          <SeaBands t={m.t} />
          <Isles group="andaman" fill={gold > 0.5 ? GN : ISLE} k={1} lift={0.3 + 0.4 * m.pulse(as + 4, 12)} min={40} />
          <Isles group="nicobar" fill={gold > 0.5 ? GN : ISLE} k={1} lift={0.3 + 0.4 * m.pulse(as + 4, 12)} min={wide ? 30 : 0} />
          <LatLine lat={KANYA_LAT} a={KANYA[0]} b={96} k={m.lerp([ka - 2, ka + 14], [0, 1])} t={m.t} color={SKY} />
          <LatLine lat={INDIRA_LAT} a={INDIRA[0] + 1.5} b={75.5} k={m.lerp([dg - 2, dg + 30], [0, 1])} t={m.t} glow={0.6 * m.pulse(ch, 14)} />
          <OnMap ll={[INDIRA[0] - 2.2, KANYA_LAT]}>{(x, y) => <Arrow x={x} y={y - 6} k={m.lerp([bh, bh + 10], [0, 1])} angle={90} len={wide ? 70 : 140} color="#e8453c" />}</OnMap>
          <OnMap ll={KANYA}>{(x, y) => (
            <g>
              <Pin x={x} y={y} k={1} t={m.t} r={22} />
              {wide ? <LatSign x={x} y={y - 10} k={m.pop(ka + 10, 12)} lat={latK} t={m.t} color={SKY} pole={430} bx={x + 170} /> : null}
            </g>
          )}</OnMap>
          <OnMap ll={INDIRA}>{(x, y) => (
            <g>
              <circle cx={x} cy={y} r={50 + 10 * Math.sin(m.t / 5)} fill="#ffd84a" opacity={0.6 * m.lerp([ch - 2, ch + 8], [0, 1])} data-probe="skip" />
              {wide ? null : <Lighthouse x={x - 150} y={y - 20} k={1} t={m.t} s={0.9} />}
              <Pin x={x} y={y} k={1} t={m.t} r={wide ? 24 + 8 * m.pulse(ch + 4, 12) : 32} />
              <LatSign x={x} y={y - 10} k={m.pop(ir, 10)} lat={latI} big={!wide} glow={m.pulse(ir + 4, 10) + m.pulse(pt + 2, 12) + m.pulse(ch + 2, 14)} t={m.t} pole={wide ? 200 : 320} bx={x - (wide ? 260 : 200)} />
            </g>
          )}</OnMap>
        </IndiaView>
      </View>
    </Stage>
  );
};
export default Payoff;
