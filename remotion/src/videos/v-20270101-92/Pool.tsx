// Pool: "But the melt keeps coming and pools behind the ice. Where can it go? Up."
// The roof cut open above the ice ridge, sunlight on the snow. "melt" more beads of melt run down under the snow;
// "pools" a blue pond fills up behind the ridge, lying level against its back; "ice" it rises against the ice's wall;
// "go" its edge creeps up the roof under the snow; "up" it presses against the ice and laps up under the shingle tabs,
// a line of water working uphill under them toward the attic.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { I, IceRoom, roofAt } from "../../flat/home/icedam";
import { Shot, cam } from "./props";

const Pool: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const me = m.at("melt", 12), po = m.at("pools", 44), ic = m.at("ice", 71), go = m.at("go", 100), up = m.at("up", 123);
  const pool = m.lerp([po - 4, ic], [0.05, 0.5]) + m.lerp([ic, go], [0, 0.25]) + m.lerp([go, up + 10], [0, 0.25]);
  const c = cam(m, [
    { f: 0, z: 1.6, cx: 820, cy: roofAt(820) + 120 },
    { f: po - 6, z: 2.7, cx: I.ridge - 110, cy: roofAt(I.ridge - 110) - 10 },
    { f: up - 10, z: 1.9, cx: I.ridge - 300, cy: roofAt(I.ridge - 300) + 80 },
  ], 30);
  return (
    <Stage p={p} bg="#a9cdf0">
      <Shot c={c}>
        <IceRoom t={f} clear={1} heat={0.8} melt={m.lerp([me - 4, me + 10], [0.6, 1])} dam={1} icicles={1} pool={pool} backup={m.lerp([up - 6, m.end], [0, 1])} streak={1} freeze={0.8} />
        <Alive x={I.ridge} y={roofAt(I.ridge) - 50} hit={ic} idle={0} punch={0.15}>
          <Glow x={I.ridge} y={roofAt(I.ridge) - 50} r={60} color="#ffffff" o={m.lerp([ic - 4, ic + 6], [0, 0.6]) * m.lerp([ic + 10, go], [1, 0])} />
        </Alive>
      </Shot>
    </Stage>
  );
};
export default Pool;
