// Melt: "and melts the snow from underneath. To get back in, that melt must first freeze."
// The attic and roof cut open, the bedroom below. "melts" the warm roof boards glow and the snow over them sags;
// "snow" a bright blue layer of melt spreads between the shingles and the snow, beads of water sliding in it;
// "underneath" close on it: water under the snow while the snow on top stays white; "back" one bead slides on down
// the roof toward the eave; "first" past the wall, over the cold overhang, it stops and turns white; "freeze" the
// camera tips down the roof to the icy edge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { I, IceRoom, roofAt } from "../../flat/home/icedam";
import { Shot, cam } from "./props";

const Melt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const me = m.at("melts", 6), sn = m.at("snow", 20), un = m.at("underneath", 39), ba = m.at("back", 72), fi = m.at("first", 116), fr = m.at("freeze", 126);
  const melt = m.lerp([me, sn + 14], [0, 0.75]) + m.lerp([un, un + 14], [0, 0.25]);
  // the one bead: from mid-roof down past the wall (x = I.wall) onto the overhang, where it stops at `first`
  const drop = f >= ba - 4 ? m.lerp([ba - 4, fi], [0.62, 0.93]) : 0;
  const dropX = -40 + (I.ridge - 30 + 40) * drop;
  const ice = m.lerp([fi - 2, fi + 8], [0, 1]);
  const c = cam(m, [
    { f: 0, z: 1.05, cx: 500, cy: 700 },
    { f: un - 8, z: 2.3, cx: 520, cy: roofAt(520) + 20 },
    { f: ba + 4, z: 2.3, cx: 820, cy: roofAt(820) + 20 },
    { f: fr - 10, z: 2.0, cx: I.ridge - 40, cy: roofAt(I.ridge - 40) + 60 },
  ], 30);
  return (
    <Stage p={p} bg="#efe3cf">
      <Shot c={c}>
        <IceRoom t={f} clear={1} streak={1} puddle={0.5} heat={m.lerp([0, me + 10], [0.7, 1])} melt={melt}
          freeze={m.lerp([fi - 2, fr + 14], [0, 0.9])} drop={drop} dropIce={ice} dam={0.25} icicles={0.7} />
        <Alive x={dropX} y={roofAt(dropX) - 14} hit={fi} idle={0} punch={0.4}>
          <Glow x={dropX} y={roofAt(dropX) - 14} r={56} color="#ffffff" o={0.9 * ice * m.lerp([fi + 6, fr + 10], [1, 0.3])} />
        </Alive>
      </Shot>
    </Stage>
  );
};
export default Melt;
