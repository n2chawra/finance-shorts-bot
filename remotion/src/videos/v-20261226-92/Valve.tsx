// Valve: "It's a one-way valve that lets the groundwater in, so the empty shell fills and stays down."
// Close on the deep-end floor: "one-way" a ONE-WAY VALVE tag lands under it; "valve" a magnifying glass opens over the
// valve and its flap flips up on its hinge, big; "groundwater" an arrow of groundwater and its bubbles rush up through
// it, in the glass; "fills" the glass closes and the camera pulls back as the shell fills from below, the gold weight
// arrows coming back; "stays" the shell sits firm in its hole, the up-arrows shrinking.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Stage, Tag, View, motion } from "../../flat/kit";
import { Magnifier } from "../../flat/studied";
import { PY, UpArrows, WeightArrows, Yard, cam, pg } from "./props";

const Valve: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const empty = m.at("empty", 42), down = m.at("down", 74), one = m.at("one", 2), valve = m.at("valve", 12), gw = m.at("groundwater", 26), fills = m.at("fills", 50), stays = m.at("stays", 66);
  const c = cam(m, [{ f: 0, z: 1.25, cx: 780, cy: 1040 }, { f: empty, z: 1.0, cx: 540, cy: 960 }], 22);
  const water = 0.02 + 0.8 * m.lerp([gw, stays + 10], [0, 1]);
  const [vx, vy] = pg.valve;
  const inArrow = m.lerp([gw - 2, gw + 8], [0, 1]);
  const scene = (
    <Yard t={f} table={PY + 120} wet={0.6} pool={{ water, lift: -6 * m.pulse(down + 4, 6), valve: m.lerp([valve, valve + 8], [0, 1]), inflow: m.lerp([gw, gw + 8], [0, 1]), glowValve: m.lerp([one, one + 8], [0, 1]) }}>
      <UpArrows k={1} big={1 - 0.4 * m.lerp([stays, stays + 10], [0, 1])} />
      <FlowArrow from={[vx, vy + 150]} to={[vx, vy + 30]} k={inArrow} width={30} color="#7fd0ff" speed={2} hit={gw + 10} out={fills} />
    </Yard>
  );
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Magnifier focus={[vx, vy - 10]} lens={[700, 640]} r={250} zoom={2.6} start={valve - 2} out={empty - 6} dim={0.15} blur={3}>{scene}</Magnifier>
        <WeightArrows k={m.lerp([fills, fills + 12], [0, 1])} glow={m.lerp([stays, stays + 8], [0, 0.7])} hit={stays} />
        <Tag x={vx - 400} y={vy - 240} w={500} h={92} text="ONE-WAY VALVE" k={m.pop(one)} hit={stays} bg="#ffd84a" />
      </View>
    </Stage>
  );
};
export default Valve;
