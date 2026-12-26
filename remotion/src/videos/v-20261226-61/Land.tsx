// Land: "ज़मीन में कड़ी टक्कर। पर इसी मीटर पर लोग गिनें तो?" On "ज़मीन" Argentina lifts off India and arcs out onto the
// Arabian Sea, settling beside India at true scale as the camera opens to hold both; on "टक्कर" it swings into India's
// side and back like a boxer's punch (two gloves meeting at the contact, India shaking, a ring); on "मीटर" the camera
// leans to the empty people tube, which bounces; on "गिनें" crowd dots start raining onto India.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CountryDots } from "../../flat/people";
import { Alive, Ring } from "../../flat/life";
import { Argentina, ARG_LON, F, IndiaView, LAT, Meter, Rim, SIDE, SKY, TUBE, lerpFrame, share } from "./props";

type Params = { fig?: { pct?: string } };

const Glove: React.FC<{ x: number; y: number; flip?: boolean; color: string; s?: number }> = ({ x, y, flip, color, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <rect x={-120} y={-30} width={70} height={60} rx={14} fill="#ffffff" stroke="#1b2733" strokeWidth={6} />
    <path d="M -55 -55 Q 40 -75 55 -10 Q 60 50 -10 55 Q -55 50 -55 -55 Z" fill={color} stroke="#1b2733" strokeWidth={7} />
    <path d="M 10 -40 Q 40 -40 38 -8" fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.6} />
  </g>
);

const Land: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const za = m.at("l0", 12), tk = m.at("l1", 36), me = m.at("l2", 68), gi = m.at("l3", 91);
  // off India on "ज़मीन": up, out on an arc, down beside it with a small overshoot
  const go = m.pop(za - 2, 13, 70);
  const swing = m.lerp([tk - 8, tk], [0, 1]) * (1 - m.lerp([tk + 2, tk + 16], [0, 1]));
  const lon = ARG_LON + (SIDE[0] - ARG_LON) * go + 3.2 * swing;
  const lat = LAT.laid + (SIDE[1] - LAT.laid) * go;
  const lift = 0.15 + 1.2 * Math.sin(Math.min(1, go) * Math.PI) + 0.4 * swing;
  const frame = lerpFrame(F.india, F.side, m.lerp([za - 2, za + 22], [0, 1]));
  const lean = m.lerp([me - 4, me + 16], [0, 1]);
  const hitK = m.lerp([tk, tk + 3], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.01) + 0.04 * m.pulse(tk + 1, 7) + 0.05 * lean} cx={540 + 40 * lean} cy={960 + 90 * lean} rot={1.2 * m.pulse(tk + 1, 6) * Math.sin(m.t * 1.7)}>
        <IndiaView frame={frame} t={m.t}>
          <Rim k={1} o={0.6 + 0.4 * m.pulse(tk + 2, 10)} />
          <CountryDots name="India" n={160} k={m.lerp([gi - 2, m.end], [0, 0.6])} from={[80, 40]} color="#f2a33a" r={7} t={m.t} seed="land" />
          <Argentina lat={lat} lon={lon} lift={lift} o={0.92} hit={tk + 1} />
        </IndiaView>
        {/* the punch: two gloves meet where Argentina touches India's west coast */}
        {m.t > tk - 12 && m.t < tk + 26 ? (
          <Alive x={400} y={640} k={1} idle={0}>
            <g opacity={m.lerp([tk - 12, tk - 6], [0, 1]) * (1 - m.lerp([tk + 16, tk + 26], [0, 1]))}>
              <Glove x={250 + 110 * swing} y={640} color={SKY} s={1.5} />
              <Glove x={560 - 70 * swing} y={640} flip color="#e0812f" s={1.5} />
            </g>
          </Alive>
        ) : null}
        <Ring x={400} y={640} r={80} k={hitK * (1 - m.lerp([tk + 6, tk + 18], [0, 1]))} color="#ffd84a" width={10} />
        <Meter id="land" x={TUBE.land} k={1} level={share(pct)} t={m.t} label="ज़मीन" text={pct} textK={1} hit={za + 2} />
        <Meter id="people" x={TUBE.people} k={1} level={0} t={m.t} label="लोग" color="#f2a33a" q={1} hit={me + 2} />
      </View>
    </Stage>
  );
};
export default Land;
