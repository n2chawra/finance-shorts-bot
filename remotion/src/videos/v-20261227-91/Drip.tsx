// Drip: "A dripping faucet lets that water out before the pressure builds,"
// The faucet open a crack and the pipe below it in one frame: "dripping" drops fall one after another into the sink, each
// with a ripple; "faucet" the handle eases open a hair more; "water" the camera eases down to the pipe as the ice grows and
// the water ahead of it slides toward the faucet; "out" the drops keep falling; "pressure" the gauge holds low and its
// plate shows the normal figure; "builds" the copper stays round and whole.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, FlowArrow, Stage, View, motion } from "../../flat/kit";
import { CopperPipe, Faucet, GX, Gauge, PX1, PY, RISE, Wall, cam } from "./props";

type Params = { fig?: { normal?: string } };

const Drip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const normal = (p.beat.params as Params).fig?.normal ?? "";
  const dripping = m.at("dripping", 14), faucet = m.at("faucet", 27), water = m.at("water", 57), pressure = m.at("pressure", 87);
  const c = cam(m, [{ f: 0, z: 1.18, cx: 740, cy: 480 }, { f: water - 6, z: 1.08, cx: 600, cy: PY - 160 }], 46);
  const iceX = 384 + 80 * m.lerp([water, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.9}>
          <CopperPipe t={f} ice={iceX} seal={1} press={0.25} flow={0.4 + 0.5 * m.lerp([water, water + 8], [0, 1])} />
          <FlowArrow from={[iceX + 60, PY]} to={[PX1 - 30, PY]} k={m.lerp([water, water + 10], [0, 1])} width={44} color="#7fd0ff" />
          <FlowArrow from={[PX1, PY - 120]} to={[PX1, RISE + 40]} k={m.lerp([water + 8, water + 18], [0, 1])} width={34} color="#7fd0ff" />
          <Alive x={GX} y={PY - 90} hit={pressure}><Gauge k={0.3 + 0.02 * Math.sin(f / 6)} t={f} figure={f >= pressure ? normal : undefined} /></Alive>
          <Faucet t={f} closed={0.82 - 0.1 * m.lerp([faucet, faucet + 8], [0, 1])} drip={m.lerp([dripping - 10, dripping], [0, 1])} />
        </Wall>
      </View>
    </Stage>
  );
};
export default Drip;
