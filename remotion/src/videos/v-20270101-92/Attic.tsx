// Attic: "Above the ceiling, it starts as this room's heat, climbing into the roof"
// The bedroom's ceiling over the wet corner goes clear the rest of the way ("above"): the attic and the underside of
// the roof above the room, the room still below. "ceiling" the camera rises to the pink insulation lying over the
// room and the ceiling light's box poking up through it; "starts" the first warm glow rises off the insulation;
// "heat" orange warmth glows up through it, warm air rising; "climbs" warm air leaks up round the light's box in a
// shimmer; "roof" the camera tilts up with it to the roof boards, which blush orange where it reaches them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, motion } from "../../flat/kit";
import { I, IceRoom, roofAt } from "../../flat/home/icedam";
import { Wash } from "../../flat/home/light";
import { Shot, cam } from "./props";

const Attic: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ab = m.at("above", 11), ce = m.at("ceiling", 24), st = m.at("starts", 46), he = m.at("heat", 83), cl = m.at("climbs", 96), ro = m.at("roof", 119);
  const clear = m.lerp([0, ab + 20], [0.4, 1]);
  const heat = m.lerp([st - 4, st + 10], [0, 0.3]) + m.lerp([he - 6, he + 12], [0, 0.45]) + m.lerp([cl, ro + 8], [0, 0.25]);
  const c = cam(m, [
    { f: 0, z: 1.08, cx: 600, cy: 960 },
    { f: ce - 4, z: 1.6, cx: 420, cy: I.ceil - 140 },
    { f: ro - 22, z: 1.6, cx: 380, cy: roofAt(380) + 150 },
  ], 34);
  return (
    <Stage p={p} bg="#efe3cf">
      <Shot c={c}>
        <IceRoom t={f} clear={clear} streak={1} puddle={0.5} heat={heat} leak={m.lerp([cl - 4, cl + 14], [0, 1])} icicles={1} dam={0.6} />
        <Alive x={302} y={I.ceil - 110} hit={cl} idle={0} punch={0.3}>
          <Glow x={302} y={I.ceil - 110} r={70} color="#ffd08a" o={m.lerp([cl - 4, cl + 6], [0, 0.6])} />
        </Alive>
        <Alive x={380} y={roofAt(380) + 40} hit={ro} idle={0} punch={0.2}>
          <Glow x={380} y={roofAt(380) + 40} r={260} ry={90} color="#ff9a3c" o={m.lerp([ro - 6, ro + 8], [0, 0.6])} />
        </Alive>
      </Shot>
      <Wash color="#fff4c8" o={0.1} from="top" />
    </Stage>
  );
};
export default Attic;
