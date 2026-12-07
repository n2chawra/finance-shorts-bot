// "Yet almost all of the union's {fact3} people would still live on the smaller side of the ocean." The North
// Atlantic: on "Yet" the camera swings back to Europe; on "people" crowds of small people pop up across it; on "live"
// a people counter rolls up; on "smaller" Europe pulses, small beside Canada; on "side" an arrow points across the
// ocean to big empty Canada; on "ocean" the camera pulls back over the waves between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Stage, Ticker, View, motion, rng } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { AMap, ATLANTIC, EU_BLUE, EUROPE, On, camMix, euColors, type LL } from "./props";

type Params = { fig?: { people?: string } };
const r = rng("people-eu");
const SPOTS: LL[] = Array.from({ length: 14 }, () => [-5 + r() * 30, 42 + r() * 14]);
const TOPS = ["#d9452f", "#2f6fb0", "#f2b134", "#3f9a4a", "#8a4fb0"];

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const n = (p.beat.params as Params).fig?.people ?? "";
  const ye = m.at("yet", 2), pe = m.at("people", 40), li = m.at("live", 54), sm = m.at("smaller", 72), si = m.at("side", 82), oc = m.at("ocean", 95);
  const cam = camMix(camMix(ATLANTIC, EUROPE, m.lerp([ye, ye + 18], [0, 1])), ATLANTIC, m.lerp([sm, oc + 8], [0, 1]));
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1, { lift: 0.5 * m.pulse(sm, 16) }), Canada: { fill: EU_BLUE, k: 0.55 } }}>
          {SPOTS.map((s, i) => <On key={i} at={s} draw={(x, y) => {
            const k = m.pop(ye + 6 + i * 2.5);
            return k > 0 ? <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}><Char x={0} y={0} s={46} top={TOPS[i % TOPS.length]} face="happy" armR={[60 + 30 * Math.sin(m.t / 6 + i), 20]} /></g> : null;
          }} />)}
          <On at={[-20, 52]} draw={(x, y) => <On at={[-85, 60]} draw={(x2, y2) => <FlowArrow from={[x, y]} to={[x2 + 120, y2]} k={m.lerp([si, si + 14], [0, 1])} hit={oc} />} />} />
        </AMap>
      </View>
      <Ticker x={200} y={360} w={640} h={190} label="PEOPLE IN THE UNION" value={n} at={li} k={m.pop(pe)} hit={sm} />
    </Stage>
  );
};
export default People;
