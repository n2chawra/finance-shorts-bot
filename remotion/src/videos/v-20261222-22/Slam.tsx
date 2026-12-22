// Slam: "Then everything slams back down, because the focus sensor only sees through those mirrors, to measure the next
// shot. Up, shoot, down: {fact1} times a second. So why can't it go faster?"
// The whole cut-open camera. "slams": both mirrors drop with a small bounce and the eyepiece lights again. "sensor"
// (close on the floor): the AF sensor lights. "mirrors": the light runs through the main mirror, off the small one and
// down onto it. "measure": focus points flash across it. "Up" (close on the mirror): the mirrors start cycling up,
// "shoot": the shutter fires behind them, "down": they crash back. "times" (medium on the top screen): the rate lands
// on the top screen as the mirrors keep slapping. "why": a "?" lights by it. "faster" (close): back on the swinging mirror.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, DSLR, FigLabel3D, Focus, Label3D, TECH } from "../../three/index";
import { A, camKeys, cycle, DslrStage, IllTag, k01 } from "./props";

type Params = { fig?: { fps?: string } };

/** This beat's anchors: "top" looks down on the top screen from over the cut, with the mirror box below it in frame;
 * its medium is about the mirror's close, so going there and back is a pan, not a zoom. */
const SA = { ...A, top: { look: dslrPt(2, 30, -22), dir: [0.35, 0.8, 1] as [number, number, number], d: 6.8 }, floor: { ...A.floor!, d: 9 } };

const Slam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const slams = m.at("slams", 28);
  const sensor = m.at("sensor", 80);
  const mirrors = m.at("mirrors", 127);
  const measure = m.at("measure", 149);
  const up = m.at("up", 193);
  const times = m.at("times", 247);
  const why = m.at("why", 283);
  const c = cycle(f, up, 27);
  const drop = k01(f, slams, 7, (x) => x * x);
  const bounce = f > slams + 7 && f < slams + 17 ? 0.08 * Math.sin(((f - slams - 7) / 10) * Math.PI) : 0;
  const mirror = f < up ? Math.max(0, 1 - drop + bounce) : c.mirror;
  const wound = 1 - k01(f, slams, 10);
  const cycles = f >= up ? Math.floor((f - up) / 27) : 0;
  const down = 1 - mirror;
  return (
    <DslrStage f={f} hit={[slams, up, times]} overlay={<IllTag />}
      cam={{
        mirror, first: f < up ? wound : c.first, second: f < up ? wound : c.second, expose: f < up ? 0 : c.expose,
        through: k01(f, mirrors, 10) * Math.pow(down, 1.4) * 0.8, af: k01(f, mirrors + 6, 10) * Math.pow(down, 1.4),
        afLit: k01(f, sensor, 8) * (f < up ? 1 : down), afPoints: k01(f, measure, 6) * (f < up ? 1 : down), sensorLit: f >= up ? 0.6 * c.expose : 0,
        topAsk: f >= why, topBars: f < up ? 0.3 : Math.min(10, 3 + cycles) / 10, topLit: 1,
      }}>
      <Camera3D keys={camKeys(p, SA)} seed="v2222-slam" />
      <Focus at={f < sensor ? A.body!.look : f < up ? A.floor!.look : f < times ? A.mirror!.look : f < m.at("faster", 305) ? SA.top.look : A.mirror!.look} range={9} />
      <Label3D at={dslrPt(11, DSLR.afY, 0)} offset={[0.8, 1.4, 0.4]} text="FOCUS SENSOR" start={sensor} end={up} px={56} color={TECH.lime} />
      {fig.fps && <FigLabel3D fig={fig.fps} caption="shots a second" at={dslrPt(-4, 62, -44)} start={times} count={14} end={m.end + 30} px={100} color={TECH.amber} />}
    </DslrStage>
  );
};
export default Slam;
