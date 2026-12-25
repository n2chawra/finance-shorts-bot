// Hook: "जापान भारत में समा जाता है, फिर भी ज़्यादा ठसाठस कौन?" Frame 0: India framed close, lit saffron, Japan (labelled) hovering
// just above it at true scale, and under the map the level two-pan crowd scale with a big '?' on its post. On "भारत" India's
// edge traces gold, on "समा" Japan drops into the middle of India with a bounce while the camera closes in; on "फिर" the
// camera eases back, on "ठसाठस" crowds spill onto both pans, and on "कौन?" the scale rocks one way, then the other.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { Crowd, GOLD, HOOK0, HOVER, HOOK_END, Hypo, JPN, Map, Moved, OnMap, SAFF, SC, Scale, Tag, lerpFrame, paramsOf, smooth } from "./props";

const HOOK_CLOSE = { center: [82, 11] as [number, number], scale: 1220 };
const IN_INDIA: [number, number] = [80, 22];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const ja = m.at("japan", 13), bh = m.at("bharat", 28), sa = m.at("samaa", 42), ph = m.at("phir", 76), th = m.at("thasa", 109), ka = m.at("kaun", 113);
  const lin = (x: number) => x;
  // Japan is already rising at frame 0; carried from "जापान", landing inside India on "समा"
  const carry = HOVER + m.lerp([0, sa - 2], [0, 0.06], lin) + m.lerp([sa - 2, sa + 22], [0, 1 - HOVER - 0.06], smooth);
  const frame = lerpFrame(lerpFrame(HOOK0, HOOK_CLOSE, m.lerp([sa - 6, sa + 18], [0, 1], smooth)), HOOK_END, m.lerp([ph, th + 6], [0, 1], smooth));
  const tip = m.t < ka ? 0 : 0.7 * Math.sin((m.t - ka) / 4.5) * Math.exp(-(m.t - ka) / 40);
  const drop = 1;
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} home={0}>
          <Moved k={0} fill={SAFF} lift={0.5 * m.pulse(sa + 4, 14)} edge={m.lerp([bh, bh + 16], [0, 1]) * (1 - 0.6 * m.lerp([ph, ph + 20], [0, 1]))} />
          <DropOn name="Japan" to={IN_INDIA} k={carry} fill={JPN} t={m.t} hit={sa + 4} detail="110m" height={130} label={labels.japan} labelSize={52} />
          <OnMap at={[77.5, 13]}>{(x, y) => <Tag x={x} y={y} k={m.pop(bh, 9) * (1 - m.lerp([th - 4, th + 4], [0, 1]))} text={labels.india ?? ""} bg="#ffffff" size={54} />}</OnMap>
          <OnMap at={IN_INDIA}>{(x, y) => <Ring x={x} y={y} r={190} k={m.lerp([sa + 6, sa + 20], [0, 1])} hit={sa + 6} out={ph} color={GOLD} width={10} />}</OnMap>
        </Map>
      </View>
      {drop > 0 ? (
        <g transform={`translate(0 ${-700 * (1 - Math.min(1, drop))})`}>
          <Scale x={SC.x} y={SC.y} tip={tip} t={m.t} k={1} s={SC.s} left={labels.india ?? ""} right={labels.japan ?? ""} qk={1 + 0.15 * m.pulse(ka, 12)} mark={labels.q ?? "?"}
            leftIn={(x, y) => <Crowd x={x} y={y} n={24} k={m.lerp([th, th + 14], [0, 1], lin)} t={m.t} seed={5} size={1.9} />}
            rightIn={(x, y) => <Crowd x={x} y={y} n={24} k={m.lerp([th + 3, th + 17], [0, 1], lin)} t={m.t} seed={2} size={1.9} />} />
        </g>
      ) : null}
      <Hypo t={m.t} y={250} />
    </Stage>
  );
};
export default Hook;
