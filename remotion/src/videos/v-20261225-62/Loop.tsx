// Loop: "आपके शहर में भीड़ कितनी? और जापान भारत में…" From the payoff's map the crowd scale sinks away and the camera eases in on
// India; on "शहर" city pins drop onto India one after another (Mumbai, Kolkata, Chennai, Delhi), and on "भीड़" each one
// throbs with a little crowd round it, as if asking the viewer; on "जापान" the pins go, the camera eases back to the
// hook's opening frame and Japan starts to rise off the Pacific with its shadow, India lit saffron and the 'काल्पनिक' tag
// on: exactly frame 0 of the hook, so the video loops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Ring, Stage, View, motion } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { Badge, Crowd, DELHI, HOOK0, HOVER, Hypo, JPN, Map, Moved, OnMap, SAFF, SC, Scale, lerpFrame, paramsOf, smooth } from "./props";

const PAY = { center: [107, 4] as [number, number], scale: 760 };     // the payoff's map
const CITY = { center: [82, 14] as [number, number], scale: 1150 };
const PINS: [number, number][] = [[72.88, 19.07], [88.36, 22.57], [80.27, 13.08], DELHI];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const sh = m.at("shehar", 20), bh = m.at("bheed", 35), ja = m.at("japan", 66);
  const frame = lerpFrame(lerpFrame(PAY, CITY, m.lerp([0, sh + 6], [0, 1], smooth)), HOOK0, m.lerp([ja - 6, p.beat.frames - 4], [0, 1], smooth));
  const back = m.lerp([ja, ja + 14], [0, 1], smooth);
  const out = m.lerp([0, 14], [0, 1], (x) => x * x) * (1 - back);
  // Japan: at rest at home, rising at the very end to where the hook's frame 0 has it
  const rise = m.lerp([ja, p.beat.frames - 2], [0, HOVER], smooth);
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map frame={frame} home={0} colors={{ Japan: { fill: JPN, flag: "Japan", k: 1 - m.lerp([ja, ja + 8], [0, 1]) } }}>
          <Moved k={0} fill={SAFF} />
          {PINS.map((c, i) => (
            <OnMap key={i} at={c}>{(x, y) => (
              <Alive x={x} y={y} k={m.pop(sh + i * 4, 9)} hit={bh + i * 2} out={ja + i} idle={0.6}>
                <g>
                  <Crowd x={x} y={y + 30} n={Math.round(14 * m.lerp([bh + i * 2, bh + i * 2 + 12], [0, 1]))} k={1} t={m.t} w={120} seed={i + 3} size={1.7} />
                  <path d={`M ${x} ${y} l -22 -44 a 25 25 0 1 1 44 0 Z`} fill="#e8453c" stroke="#1d1a2b" strokeWidth={5} />
                  <circle cx={x} cy={y - 52} r={9} fill="#ffffff" />
                </g>
              </Alive>
            )}</OnMap>
          ))}
          {PINS.map((c, i) => <OnMap key={`r${i}`} at={c}>{(x, y) => <Ring x={x} y={y - 20} r={70} k={m.lerp([bh + i * 2, bh + i * 2 + 10], [0, 1])} hit={bh + i * 2} out={ja} color="#ffd84a" width={8} />}</OnMap>)}
          {rise > 0 ? <DropOn name="Japan" to={[80, 22]} k={rise} fill={JPN} t={m.t} detail="110m" height={130} /> : null}
        </Map>
      </View>
      {out < 1 ? (
        <g transform={`translate(0 ${700 * out})`} opacity={1 - out * out}>
          <Scale x={SC.x} y={SC.y} tip={-1 * (1 - back)} t={m.t} k={1} s={SC.s} left={labels.india ?? ""} right={labels.japan ?? ""} qk={back}
            leftIn={(x, y) => <Crowd x={x} y={y - 44} n={26} k={1} t={m.t} w={170} seed={5} size={1.9} />}
            rightIn={(x, y) => <Crowd x={x} y={y - 44} n={18} k={1} t={m.t} w={170} seed={2} size={1.9} />} />
        </g>
      ) : null}
      <Badge x={860} y={560} k={m.pop(bh + 12, 9) * (1 - m.lerp([ja - 4, ja + 4], [0, 1]))} t={m.t} mark={labels.q ?? "?"} r={80} />
      <Hypo t={m.t} y={125 + 125 * m.lerp([0, 16], [0, 1])} s={0.7 + 0.3 * m.lerp([0, 16], [0, 1])} />
    </Stage>
  );
};
export default Loop;
