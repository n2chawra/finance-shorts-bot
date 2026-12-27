// Burst: "climbing past {fact1} pounds per square inch, until the pipe splits right here, where there's no ice."
// Close on the gauge: "climbing" its level shoots up; "past" it crosses the red mark and the plate shows the burst
// figure; "pounds" the bulge swells to its biggest; "splits" the copper tears open with spray; "here" a ring round the
// split; "ice" the camera slides back to show the ice plug far away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Ring, Stage, View, motion } from "../../flat/kit";
import { BX, CopperPipe, Faucet, Gauge, PY, Wall, cam } from "./props";

type Params = { fig?: { burst?: string } };

const Burst: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const burst = (p.beat.params as Params).fig?.burst ?? "";
  const inch = m.at("inch", 42), until = m.at("until", 48);
  const climbing = m.at("climbing", 2), past = m.at("past", 12), pounds = m.at("pounds", 30), splits = m.at("splits", 56), here = m.at("here", 70), ice = m.at("ice", 90);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 470, cy: 680 }, { f: splits, z: 1.25, cx: BX, cy: PY - 80 }, { f: ice, z: 1.0, cx: 500, cy: 800 }], 16);
  const k = 0.65 + 0.3 * m.lerp([climbing, past + 6], [0, 1]) + 0.05 * m.lerp([pounds, splits], [0, 1]);
  const shake = f >= splits && f < splits + 10 ? 8 * Math.sin(f * 2.3) : 0;
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx + shake} cy={c.cy}>
        <Wall t={f} frost={0.95}>
          <CopperPipe t={f} ice={460} strain={1 - m.lerp([splits, splits + 6], [0, 1])} seal={1} press={1} bulge={0.7 + 0.15 * m.lerp([pounds, inch], [0, 1]) + 0.15 * m.lerp([inch, inch + 8], [0, 1])} crack={0.3 * m.lerp([pounds + 8, until], [0, 1]) + 0.7 * m.lerp([until, until + 8], [0, 1])} split={m.lerp([splits, splits + 12], [0, 1])} />
          <Alive x={520} y={PY - 36} hit={past}><Gauge k={k} t={f} figure={f >= past ? burst : undefined} over={f >= past} /></Alive>
          <Faucet t={f} lock={1} />
          <Ring x={BX} y={PY - 30} r={190} ry={140} k={m.lerp([here, here + 14], [0, 1])} color="#ff5a3d" />
        </Wall>
      </View>
      <Flash k={m.pulse(splits + 1, 5) * 0.6} />
    </Stage>
  );
};
export default Burst;
